"use client";

import type { Feed } from "./feeds";

const cache = new Map<string, { at: number; feed: Feed }>();
const FRESH_MS = 300_000;

/** The copy fetched in the last few minutes, if there is one. */
export function cachedFeed(id: string): Feed | null {
  const hit = cache.get(id);
  return hit && Date.now() - hit.at < FRESH_MS ? hit.feed : null;
}

/** Live information pulled from the web through /api/feed/<id>. */
export async function fetchFeed(id: string): Promise<Feed> {
  const hit = cachedFeed(id);
  if (hit) return hit;
  const r = await fetch(`/api/feed/${id}`);
  const j = await r.json();
  if (!r.ok) throw new Error(j.error ?? "불러오지 못했어요");
  const feed = j as Feed;
  // a failed or old answer is asked for again next time
  if (feed.items.length && !feed.old) cache.set(id, { at: Date.now(), feed });
  return feed;
}
