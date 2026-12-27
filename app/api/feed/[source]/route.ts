import { unstable_cache } from "next/cache";
import { NextResponse } from "next/server";
import { isFeedId, type FeedId } from "@/lib/feedTabs";
import { loadFeed, type Feed } from "@/lib/feeds";

const REFRESH_S = 600;
/** A kept copy older than this is not shown while the source still answers. */
const TOO_OLD_MS = 20 * 60_000;

const good = (feed: Feed) => feed.items.length > 0 && !feed.old;

/** The last good answer, shared by every server instance. A failure throws, so it never replaces a good copy. */
const kept = unstable_cache(
  async (id: FeedId) => {
    const feed = await loadFeed(id);
    if (!good(feed)) throw new Error(`${id}: nothing new`);
    return feed;
  },
  ["feed-v2"],
  { revalidate: REFRESH_S },
);

/** The cache hands out an old copy while it fetches a new one. After a quiet night that copy is hours old, so ask again. */
async function current(id: FeedId): Promise<Feed> {
  const copy = await kept(id).catch(() => null);
  if (copy && Date.now() - Date.parse(copy.updatedAt) < TOO_OLD_MS) return copy;
  const fresh = await loadFeed(id);
  return good(fresh) || !copy ? fresh : { ...copy, old: true };
}

export async function GET(_req: Request, ctx: { params: Promise<{ source: string }> }) {
  const { source } = await ctx.params;
  if (!isFeedId(source)) return NextResponse.json({ error: "unknown feed" }, { status: 404 });
  const feed = await current(source);
  return NextResponse.json(feed, { headers: { "Cache-Control": good(feed) ? `public, s-maxage=${REFRESH_S}, stale-while-revalidate=${REFRESH_S}` : "no-store" } });
}
