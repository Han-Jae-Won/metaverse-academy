import { shuffle } from "./aiLessons";
import { isHeavy } from "./calmNews";
import type { FeedItem } from "./feeds";

/** Fill the blank in today's headlines, for any list of words. `find` is how headlines write the word. */
export type NewsWord = { ko: string; en: string; find: RegExp; mean: string };
export const wordsUsed = (title: string, words: NewsWord[]) => words.filter((w) => w.find.test(title));

export const WORD_ROUNDS = 5;
export const BLANK = "◯◯◯";
export type WordRound = { word: NewsWord; choices: NewsWord[]; /** Missing when no headline of today uses the word. */ news?: { blanked: string; title: string; source?: string; link?: string } };

/** Today's headlines first; when there are too few, the rest asks for the meaning alone. */
export function newsRounds(items: FeedItem[], words: NewsWord[], rnd: () => number = Math.random): WordRound[] {
  const out: WordRound[] = [];
  const add = (w: NewsWord, news?: WordRound["news"], also: NewsWord[] = []) => {
    // a word that is still readable in the headline would be a silly choice, and one inside the other would fit too
    const others = shuffle(words.filter((x) => x !== w && !also.includes(x) && !x.ko.includes(w.ko) && !w.ko.includes(x.ko)), rnd).slice(0, 2);
    out.push({ word: w, news, choices: shuffle([w, ...others], rnd) });
  };
  for (const it of shuffle(items, rnd)) {
    if (out.length === WORD_ROUNDS) return out;
    if (isHeavy(it.title, it.sub)) continue;
    const here = wordsUsed(it.title, words);
    const w = here.find((x) => !out.some((r) => r.word === x));
    if (!w) continue;
    const blanked = it.title.replace(new RegExp(w.find.source, `g${w.find.flags}`), BLANK);
    add(w, { blanked, title: it.title, source: it.sub, link: it.link }, here);
  }
  for (const w of shuffle(words, rnd)) if (out.length < WORD_ROUNDS && !out.some((r) => r.word === w)) add(w);
  return out;
}
