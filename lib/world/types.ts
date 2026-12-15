import type { Region } from "../landmarks";

/** A world-tour landmark before it gets a spot on the map. `model` is a shape script (see components/scene/shapeKit.ts). */
export type Spot = {
  id: string;
  region: Region;
  name: string;
  city: string;
  flag: string;
  emoji: string;
  facts: string[];
  phrases: { en: string; ko: string }[];
  model: string;
};

export function spots(region: Region, rows: [string, string, string, string, string, string[], [string, string][], string][]): Spot[] {
  return rows.map(([id, name, city, flag, emoji, facts, phrases, model]) => ({
    id,
    region,
    name,
    city,
    flag,
    emoji,
    facts,
    phrases: phrases.map(([en, ko]) => ({ en, ko })),
    model: model.trim(),
  }));
}
