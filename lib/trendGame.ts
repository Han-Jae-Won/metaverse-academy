import { isHeavy } from "./calmNews";
import type { FeedItem } from "./feeds";
import { mix, rng } from "./lifeQuestions";

export const TREND_ROUNDS = 5;
export type TrendRound = [FeedItem, FeedItem];

/** Pairs of searches where one was clearly searched more. Null when today's list has too few of them. */
export function trendRounds(items: FeedItem[], seed: string): TrendRound[] | null {
  const r = rng(seed);
  const usable = items.filter((i) => i.traffic && !isHeavy(i.title, i.sub));
  const pairs = usable.flatMap((a, i) => usable.slice(i + 1).flatMap((b): TrendRound[] => (a.traffic === b.traffic ? [] : [r() < 0.5 ? [a, b] : [b, a]])));
  const used = new Map<FeedItem, number>();
  const out: TrendRound[] = [];
  // each word shows up once if possible, then again
  for (const limit of [1, 2, 3])
    for (const pair of mix(pairs, r)) {
      if (out.length === TREND_ROUNDS || out.includes(pair) || pair.some((x) => (used.get(x) ?? 0) >= limit)) continue;
      out.push(pair);
      for (const x of pair) used.set(x, (used.get(x) ?? 0) + 1);
    }
  return out.length >= 3 ? out : null;
}
