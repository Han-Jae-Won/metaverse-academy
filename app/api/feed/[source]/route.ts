import { NextResponse } from "next/server";
import { FEED_IDS, loadFeed, type FeedId } from "@/lib/feeds";

export async function GET(_req: Request, ctx: { params: Promise<{ source: string }> }) {
  const { source } = await ctx.params;
  if (!(FEED_IDS as readonly string[]).includes(source)) return NextResponse.json({ error: "unknown feed" }, { status: 404 });
  try {
    const feed = await loadFeed(source as FeedId);
    return NextResponse.json(feed, { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1800" } });
  } catch (e) {
    console.error("feed", source, e);
    return NextResponse.json({ error: "지금은 정보를 가져오지 못했어요. 잠시 뒤에 다시 열어 주세요." }, { status: 502 });
  }
}
