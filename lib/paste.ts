export interface PasteRecord {
  content: string;
  expires_at_ms: number | null;
  max_views: number | null;
}

export interface PasteCreateInput {
  content: string;
  ttl_seconds?: number;
  max_views?: number;
}

export interface PasteResponse {
  content: string;
  remaining_views: number | null;
  expires_at: string | null;
}

export function getNowMs(requestHeaders?: Headers): number {
  if (process.env.TEST_MODE === "1" && requestHeaders) {
    const testNow = requestHeaders.get("x-test-now-ms");
    if (testNow !== null) {
      const ms = parseInt(testNow, 10);
      if (!Number.isNaN(ms)) return ms;
    }
  }
  return Date.now();
}

export function validateCreateBody(body: unknown): {
  content?: string;
  ttl_seconds?: number;
  max_views?: number;
  error?: { status: number; body: object };
} {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { error: { status: 400, body: { error: "Invalid JSON body" } } };
  }
  const o = body as Record<string, unknown>;
  const content = o.content;
  if (typeof content !== "string") {
    return { error: { status: 400, body: { error: "content is required and must be a non-empty string" } } };
  }
  const trimmed = content.trim();
  if (trimmed.length === 0) {
    return { error: { status: 400, body: { error: "content is required and must be a non-empty string" } } };
  }
  let ttl_seconds: number | undefined;
  if (o.ttl_seconds !== undefined) {
    if (typeof o.ttl_seconds !== "number" || !Number.isInteger(o.ttl_seconds) || o.ttl_seconds < 1) {
      return { error: { status: 400, body: { error: "ttl_seconds must be an integer >= 1" } } };
    }
    ttl_seconds = o.ttl_seconds;
  }
  let max_views: number | undefined;
  if (o.max_views !== undefined) {
    if (typeof o.max_views !== "number" || !Number.isInteger(o.max_views) || o.max_views < 1) {
      return { error: { status: 400, body: { error: "max_views must be an integer >= 1" } } };
    }
    max_views = o.max_views;
  }
  return { content: trimmed, ttl_seconds, max_views };
}
