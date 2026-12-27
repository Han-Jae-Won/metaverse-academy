/** Finds what a foreign search word is called in Korean, and picks Korean headlines that are really about it. No translation service: names come from Wikipedia. */

const SMALL = /^(a|and|da|das|de|del|di|do|dos|du|e|et|la|le|les|of|the|van|von|y)$/i;
const upper = (w: string) => w.charAt(0).toLocaleUpperCase() + w.slice(1);
const titleCase = (s: string) => s.split(" ").map((w, i) => (i && SMALL.test(w) ? w.toLowerCase() : upper(w))).join(" ");

/** Searches are typed in small letters, but page names care about capitals. */
export const pageNames = (word: string) => [...new Set([titleCase(word), upper(word)])].filter((n) => !/[|#<>[\]{}]/.test(n));

type Step = { from: string; to: string };
export type WikiAnswer = { query?: { normalized?: Step[]; redirects?: Step[]; pages?: Record<string, { title: string; langlinks?: { "*": string }[]; pageprops?: { disambiguation?: string } }> } };

/** Korean page names for the words that have one. Pages listing several meanings are left out: nobody knows which one was meant. */
export function koreanNames(words: string[], { query }: WikiAnswer): Map<string, string> {
  const go = new Map([...(query?.normalized ?? []), ...(query?.redirects ?? [])].map((s) => [s.from, s.to]));
  const found = new Map(
    Object.values(query?.pages ?? {}).flatMap((p) => {
      const name = p.pageprops?.disambiguation === undefined ? p.langlinks?.[0]?.["*"].replace(/\s*\([^)]*\)$/, "").replace(/ FC$/, "") : undefined;
      return name && /[가-힣]/.test(name) ? [[p.title, name] as const] : [];
    }),
  );
  const out = new Map<string, string>();
  for (const word of words)
    for (let name of pageNames(word)) {
      for (let i = 0; i < 4 && go.has(name); i++) name = go.get(name)!;
      const ko = found.get(name);
      if (ko && !out.has(word)) out.set(word, ko);
    }
  return out;
}

const plain = (s: string) => s.toLocaleLowerCase().replace(/[\s·.,'’\-]/g, "");

/**
 * The first headline that is in Korean and names the thing itself: search results also bring in loosely related news.
 * `name` is the Korean name if there is one. Without it, a single foreign word ("john") could be anyone.
 */
export function aboutIt<T extends { title: string }>(headlines: T[], word: string, name?: string): T | undefined {
  const family = name?.split(" ").at(-1);
  const wanted = [name, family && family.length > 2 ? family : undefined, name || word.includes(" ") ? word : undefined].filter((n) => n !== undefined).map(plain).filter((n) => n.length > 1);
  return headlines.find(({ title }) => {
    const hangul = title.match(/[가-힣]/g)?.length ?? 0;
    const letters = title.match(/\p{L}/gu)?.length ?? 0;
    return hangul * 2 > letters && wanted.some((n) => plain(title).includes(n));
  });
}
