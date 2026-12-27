import { NextResponse } from "next/server";
import { isFeedId } from "@/lib/feedTabs";
import { loadFeed } from "@/lib/feeds";

export async function GET(_req: Request, ctx: { params: Promise<{ source: string }> }) {
  const { source } = await ctx.params;
  if (!isFeedId(source)) return NextResponse.json({ error: "unknown feed" }, { status: 404 });
  const feed = await loadFeed(source);
  // Shared for ten minutes, and at most ten more while a new copy is fetched. A failure is not kept.
  const good = feed.items.length > 0 && !feed.old;
  return NextResponse.json(feed, { headers: { "Cache-Control": good ? "public, s-maxage=600, stale-while-revalidate=600" : "no-store" } });
}
