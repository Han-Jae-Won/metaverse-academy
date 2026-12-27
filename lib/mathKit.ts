/** Small tools shared by the math hall's question makers. */
export type LevelId = "sprout" | "chef" | "master";
export type Verdict = { ok: boolean; say: string };
/** Questions in one round. */
export const ROUND = 5;

export type Rnd = () => number;
export const int = (rnd: Rnd, from: number, to: number) => from + Math.floor(rnd() * (to - from + 1));
export const pick = <T,>(list: readonly T[], rnd: Rnd) => list[Math.floor(rnd() * list.length)];
export function shuffle<T>(list: readonly T[], rnd: Rnd) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
/** Five questions that all differ. */
export function round<T>(make: (i: number) => T): T[] {
  const out: T[] = [];
  const seen = new Set<string>();
  for (let guard = 0; out.length < ROUND && guard < 500; guard++) {
    const q = make(out.length);
    const key = JSON.stringify(q);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(q);
  }
  return out;
}

/** Korean particles after a number follow its last digit read aloud. */
const closed = (n: number) => [0, 1, 3, 6, 7, 8].includes(Math.abs(n) % 10);
export const josa = (n: number, [a, b]: [string, string]) => `${n}${closed(n) ? a : b}`;
/** "3으로" but "7로": an ㄹ ending takes the short form. */
export const byNumber = (n: number) => `${n}${[0, 3, 6].includes(n % 10) ? "으로" : "로"}`;
