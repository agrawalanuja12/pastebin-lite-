import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getNowMs } from "@/lib/paste";
import { getPaste } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function ViewPastePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const headersList = await headers();
  const nowMs = getNowMs(headersList);

  const result = await getPaste(id, nowMs, true);
  if (result.status === "unavailable") {
    notFound();
  }

  return (
    <main className="paste-view">
      <pre className="paste-content">{result.content}</pre>
    </main>
  );
}
