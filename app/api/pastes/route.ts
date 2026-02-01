import { NextResponse } from "next/server";
import { validateCreateBody } from "@/lib/paste";
import { createPaste } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const validated = validateCreateBody(body);
  if (validated.error) {
    return NextResponse.json(
      validated.error.body,
      { status: validated.error.status }
    );
  }

  const { content, ttl_seconds, max_views } = validated;

  const nowMs = Date.now();
  const expires_at_ms =
    ttl_seconds !== undefined ? nowMs + ttl_seconds * 1000 : null;

  try {
    const id = await createPaste({
      content: content!,
      expires_at_ms,
      max_views: max_views ?? null,
    });

    const baseUrl = new URL(request.url).origin;
    const url = `${baseUrl}/p/${id}`;

    return NextResponse.json(
      { id, url },
      { status: 201 }
    );
  } catch (e) {
    console.error("Create paste error:", e);
    return NextResponse.json(
      { error: "Persistence unavailable" },
      { status: 503 }
    );
  }
}
