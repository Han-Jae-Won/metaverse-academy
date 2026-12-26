/**
 * The search box on the entrance page. No imports, so scripts/find.test.mjs can run it.
 * Spaces, capitals and punctuation do not matter: "가위 바위보" finds "3강. 가위바위보 심판".
 */
export type Findable = { name: string; /** Other words it can be found by: the course, the country. */ also?: string };

const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
/** "3강. 조건문" is looked for as "조건문" too. */
const title = (s: string) => plain(s.replace(/^\d+강\.?\s*/, ""));

/** Matches, best first: the name starts with the words, contains them, or something about it does. */
export function find<T extends Findable>(query: string, list: T[]): T[] {
  const q = plain(query);
  if (!q) return [];
  const rank = (x: T) => {
    if (title(x.name).startsWith(q) || plain(x.name).startsWith(q)) return 0;
    if (plain(x.name).includes(q)) return 1;
    return plain(`${x.also ?? ""}${x.name}`).includes(q) || plain(x.also ?? "").includes(q) ? 2 : 3;
  };
  return list
    .map((x) => ({ x, r: rank(x) }))
    .filter((e) => e.r < 3)
    .sort((a, b) => a.r - b.r)
    .map((e) => e.x);
}
