import { getKV } from "./redis";
import type { PasteRecord } from "./paste";
import { nanoid } from "nanoid";

const PREFIX = "paste:";
const VIEWS_SUFFIX = ":views";

function key(id: string) {
  return PREFIX + id;
}

function viewsKey(id: string) {
  return PREFIX + id + VIEWS_SUFFIX;
}

export async function createPaste(record: PasteRecord): Promise<string> {
  const kv = getKV();
  if (!kv) throw new Error("Persistence unavailable");
  const id = nanoid(10);
  await kv.set(key(id), JSON.stringify(record));
  await kv.set(viewsKey(id), 0);
  return id;
}

export async function getPaste(
  id: string,
  nowMs: number,
  consumeView: boolean
): Promise<
  | { status: "ok"; content: string; remaining_views: number | null; expires_at: string | null }
  | { status: "unavailable" }
> {
  const kv = getKV();
  if (!kv) throw new Error("Persistence unavailable");

  const raw = await kv.get<string>(key(id));
  if (raw === null || raw === undefined) return { status: "unavailable" };

  let record: PasteRecord;
  try {
    record = typeof raw === "string" ? (JSON.parse(raw) as PasteRecord) : (raw as PasteRecord);
  } catch {
    return { status: "unavailable" };
  }

  if (record.expires_at_ms !== null && nowMs >= record.expires_at_ms) {
    return { status: "unavailable" };
  }

  const views = (await kv.get<number>(viewsKey(id))) ?? 0;
  if (record.max_views !== null && views >= record.max_views) {
    return { status: "unavailable" };
  }

  if (consumeView) {
    const newViews = await kv.incr(viewsKey(id));
    if (record.max_views !== null && newViews > record.max_views) {
      return { status: "unavailable" };
    }
    const remaining = record.max_views !== null ? Math.max(0, record.max_views - newViews) : null;
    const expires_at =
      record.expires_at_ms !== null ? new Date(record.expires_at_ms).toISOString() : null;
    return {
      status: "ok",
      content: record.content,
      remaining_views: remaining,
      expires_at,
    };
  }

  const remaining =
    record.max_views !== null ? Math.max(0, record.max_views - views) : null;
  const expires_at =
    record.expires_at_ms !== null ? new Date(record.expires_at_ms).toISOString() : null;
  return {
    status: "ok",
    content: record.content,
    remaining_views: remaining,
    expires_at,
  };
}
