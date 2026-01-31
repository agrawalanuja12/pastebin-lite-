import { getKV } from "@/lib/redis";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const kv = getKV();
  const ok = kv !== null;
  try {
    if (kv) {
      await kv.ping();
    }
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
  return NextResponse.json({ ok });
}
