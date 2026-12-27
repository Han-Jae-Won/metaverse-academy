import type { FeedItem } from "./feeds";
import type { FeedId } from "./feedTabs";

export type Lang = "en" | "ja" | "fr" | "pt";

/** What the foreign lists are written in. The English news and the history feed are left out: they are there to learn English from. */
export const FOREIGN: Partial<Record<FeedId, Lang>> = { "trend-us": "en", "trend-gb": "en", "trend-jp": "ja", "trend-fr": "fr", "trend-br": "pt", "trend-hn": "en" };

const KANA_KANJI = /[\u3040-\u30ff\u4e00-\u9fff]/;
const isAddress = (s: string) => /^[\w-]+(\.[\w-]+)+$/.test(s);

/** Lists mix languages, and a Japanese translator makes nonsense of Vietnamese. */
export const translatable = (text: string, lang: Lang) => /\p{L}/u.test(text) && !/[가-힣]/.test(text) && !isAddress(text) && KANA_KANJI.test(text) === (lang === "ja");

/** Every text of a list that wants Korean, in reading order: all search words first. */
export function textsOf(items: FeedItem[], lang: Lang): string[] {
  const all = [...items.filter((i) => !i.ko?.title).map((i) => i.title), ...items.map((i) => i.sub ?? ""), ...items.flatMap((i) => (i.more ?? []).map((m) => m.title))];
  return [...new Set(all)].filter((t) => translatable(t, lang));
}

/** The list with the Korean known so far. What has none keeps its original. */
export const withKorean = (items: FeedItem[], ko: ReadonlyMap<string, string>): FeedItem[] =>
  items.map((it) => ({
    ...it,
    ko: { ...it.ko, title: it.ko?.title ?? ko.get(it.title), sub: it.sub && ko.get(it.sub) },
    more: it.more?.map((m) => ({ ...m, ko: ko.get(m.title) })),
  }));
