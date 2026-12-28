/**
 * Combines the save on this device with the one on the server.
 *
 * `base` is what both sides last agreed on. With it we know what each side changed, so coins
 * earned on two devices add up and coins spent stay spent. Without it (a device joining an
 * account for the first time) the higher number wins, so nothing is counted twice.
 */
export type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
export type Obj = { [k: string]: Json };
export type SaveDoc = { [section: string]: Obj };

/** Best-ever numbers: keep the higher one, never add. */
const BEST = new Set(["main.finalScores", "main.bestScores", "retention.bestStreak", "fishing.best", "invite.friendsPaid", "leisure.bestUnder", "leisure.holeBest", "leisure.mazeBest", "leisure.card.strokes", "retro.best", "books.best", "pizza.best", "history.trips", "history.relics", "history.lines", "cook.best", "cook.sense", "library.best", "library.desk", "math.best", "econ.best", "econ.profit", "trivia.best", "extras.best", "sea.bestSurf", "sea.bestSwim"]);

/** Fields that only make sense together: take all of them from the side with the later day. */
const DAY_GROUPS: { section: string; day: string; fields: string[] }[] = [
  {
    section: "retention",
    day: "missionDay",
    fields: ["missionDay", "missionIds", "progress", "hallsToday", "missionClaimed", "bonusClaimed"],
  },
  { section: "retention", day: "lastCheckIn", fields: ["lastCheckIn", "streak"] },
];

const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
export const same = (a: unknown, b: unknown): boolean => {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (isObj(a) && isObj(b)) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    return [...keys].every((k) => same(a[k], b[k]));
  }
  return false;
};

function mergeList(base: Json[] | undefined, local: Json[], remote: Json[]): Json[] {
  const has = (list: Json[], x: Json) => list.some((y) => same(x, y));
  const removed = (x: Json) => !!base && has(base, x) && (!has(local, x) || !has(remote, x));
  const out: Json[] = [];
  for (const x of [...remote, ...local]) if (!has(out, x) && !removed(x)) out.push(x);
  return out;
}

function mergeValue(path: string, base: Json | undefined, local: Json | undefined, remote: Json | undefined): Json | undefined {
  if (same(local, remote)) return remote;
  // The first certificate issued stays the real one.
  if (path.startsWith("main.certificates.")) return remote ?? local;
  if (base !== undefined) {
    if (same(local, base)) return remote;
    if (same(remote, base)) return local;
  }
  if (local === undefined || local === null) return remote;
  if (remote === undefined || remote === null) return local;

  if (typeof local === "number" && typeof remote === "number") {
    const best = BEST.has(path) || BEST.has(path.slice(0, path.lastIndexOf(".")));
    if (best || typeof base !== "number") return Math.max(local, remote);
    return Math.max(0, remote + local - base);
  }
  if (Array.isArray(local) && Array.isArray(remote)) return mergeList(Array.isArray(base) ? base : undefined, local, remote);
  if (isObj(local) && isObj(remote)) {
    // {date, got}: a list that starts over every day
    if (typeof local.date === "string" && typeof remote.date === "string" && local.date !== remote.date) {
      return local.date > remote.date ? local : remote;
    }
    return mergeObj(path, isObj(base) ? base : undefined, local, remote);
  }
  // Names, colours, on/off: this device's change wins; a device that just joined takes the account's.
  return base === undefined ? remote : local;
}

function mergeObj(path: string, base: Obj | undefined, local: Obj, remote: Obj): Obj {
  const out: Obj = {};
  for (const k of new Set([...Object.keys(remote), ...Object.keys(local)])) {
    const v = mergeValue(`${path}.${k}`, base?.[k], local[k], remote[k]);
    if (v !== undefined) out[k] = v;
  }
  return out;
}

export function mergeSaves(base: SaveDoc | null, local: SaveDoc, remote: SaveDoc): SaveDoc {
  const out: SaveDoc = {};
  for (const s of new Set([...Object.keys(remote), ...Object.keys(local)])) {
    if (!local[s] || !remote[s]) {
      out[s] = remote[s] ?? local[s];
      continue;
    }
    out[s] = mergeObj(s, base?.[s], local[s], remote[s]);
    for (const g of DAY_GROUPS) {
      if (g.section !== s) continue;
      const l = String(local[s][g.day] ?? "");
      const r = String(remote[s][g.day] ?? "");
      if (l === r) continue;
      const newer = l > r ? local[s] : remote[s];
      for (const f of g.fields) if (newer[f] !== undefined) out[s][f] = newer[f];
    }
  }
  return out;
}
