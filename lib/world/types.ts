import type { Region } from "../landmarks";

/** A world-tour landmark before it gets a spot on the map. Its model is in shapes/, under the same id. */
export type Spot = {
  id: string;
  region: Region;
  name: string;
  city: string;
  flag: string;
  emoji: string;
  facts: string[];
  phrases: { en: string; ko: string }[];
};

export function spots(region: Region, rows: [string, string, string, string, string, string[], [string, string][]][]): Spot[] {
  return rows.map(([id, name, city, flag, emoji, facts, phrases]) => ({
    id,
    region,
    name,
    city,
    flag,
    emoji,
    facts,
    phrases: phrases.map(([en, ko]) => ({ en, ko })),
  }));
}
