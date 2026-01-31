# Pastebin-Lite

A small Pastebin-like application. Users can create a text paste, optionally set a time-to-live (TTL) or view-count limit, and share a link. Visiting the link shows the paste; once TTL or view limit is reached, the paste returns 404.

## Tech stack

- **Next.js 14** (App Router)
- **Upstash Redis** for persistence (serverless-friendly; survives across Vercel serverless invocations)

## Run locally

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure Redis**

   Create a [free Upstash Redis database](https://upstash.com/) and add a `.env.local` file:

   ```
   UPSTASH_REDIS_REST_URL=https://your-instance.upstash.io
   UPSTASH_REDIS_REST_TOKEN=your-token
   ```

   On Vercel, use the [Upstash integration](https://vercel.com/integrations/upstash) or set these env vars in the project settings.

3. **Start the dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

4. **Optional: deterministic expiry (for tests)**

   Set `TEST_MODE=1` and send the `x-test-now-ms` header (milliseconds since epoch) on requests; expiry checks use that value instead of real time.

## Persistence layer

**Upstash Redis** is used for all paste storage. Each paste is stored as:

- `paste:<id>` — JSON: `{ content, expires_at_ms, max_views }`
- `paste:<id>:views` — view count (integer)

This works on serverless (e.g. Vercel) because state lives in Redis, not in process memory. No database migrations or shell access are required; the app works as long as the Redis URL and token are set.

## Design decisions

- **URL in create response**: Base URL is taken from the request (`new URL(request.url).origin`) so the same code works locally and on Vercel without hardcoded domains.
- **View counting**: Both `GET /api/pastes/:id` and `GET /p/:id` consume one view so that web and API usage share the same limit.
- **Safe rendering**: Paste content on `/p/:id` is rendered as text inside a `<pre>` (React default escaping). No `dangerouslySetInnerHTML`, so no script execution.
- **404 for all unavailable cases**: Missing, expired, and view-limit-exceeded pastes all return HTTP 404 with a JSON body for the API and the shared not-found page for `/p/:id`.
- **Health check**: `GET /api/healthz` pings Redis and returns `{ ok: true }` only when the app can reach the persistence layer.

## API summary

| Route | Method | Description |
|-------|--------|-------------|
| `/api/healthz` | GET | Health check; reflects Redis availability |
| `/api/pastes` | POST | Create paste (body: `content`, optional `ttl_seconds`, `max_views`) |
| `/api/pastes/:id` | GET | Fetch paste (counts as one view); returns `content`, `remaining_views`, `expires_at` |
| `/p/:id` | GET | View paste as HTML (counts as one view) |

## Build & deploy

- **Build**: `npm run build`
- **Start**: `npm start`
- **Deploy**: Connect the repo to Vercel, add the Upstash Redis env vars, and deploy. No migrations or extra setup are required.
