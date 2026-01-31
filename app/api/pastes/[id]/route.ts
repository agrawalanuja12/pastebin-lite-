import { NextRequest, NextResponse } from "next/server";
import { getNowMs } from "@/lib/paste";
import { getPaste } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const nowMs = getNowMs(request.headers);

  try {
    const result = await getPaste(id, nowMs, true);
    if (result.status === "unavailable") {
      return NextResponse.json({ error: "Paste not found or unavailable" }, { status: 404 });
    }
    return NextResponse.json({
      content: result.content,
      remaining_views: result.remaining_views,
      expires_at: result.expires_at,
    });
  } catch (e) {
    console.error("Get paste error:", e);
    return NextResponse.json(
      { error: "Persistence unavailable" },
      { status: 503 }
    );
  }
}
