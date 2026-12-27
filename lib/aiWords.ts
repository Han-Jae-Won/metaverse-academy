import { isHeavy } from "./calmNews";
import type { FeedItem } from "./feeds";
import { shuffle } from "./aiLessons";

/** Words that keep coming up in AI news, said simply. `find` is how headlines write them. */
export type AiWord = { ko: string; en: string; find: RegExp; mean: string };
const word = (ko: string, en: string, find: RegExp, mean: string): AiWord => ({ ko, en, find, mean });
export const AI_WORDS: AiWord[] = [
  word("에이전트", "agent", /에이전트/, "목표를 말해 주면 계획을 세우고 도구를 써서 여러 단계의 일을 해내는 AI"),
  word("피지컬 AI", "physical AI", /피지컬\s?AI/i, "로봇이나 자동차처럼 진짜 세상에서 보고 움직이는 AI"),
  word("생성형 AI", "generative AI", /생성형\s?(?:AI|인공지능)/i, "글, 그림, 소리를 새로 만들어 내는 AI"),
  word("챗봇", "chatbot", /챗봇/, "사람과 글로 이야기를 주고받는 프로그램"),
  word("딥페이크", "deepfake", /딥페이크/, "AI로 진짜처럼 꾸민 가짜 얼굴이나 목소리"),
  word("자율주행", "self-driving", /자율\s?주행/, "사람이 운전하지 않아도 차가 스스로 달리는 기술"),
  word("휴머노이드", "humanoid", /휴머노이드/, "머리, 팔, 다리가 있어 사람처럼 생긴 로봇"),
  word("반도체", "chip", /반도체/, "컴퓨터가 계산하고 기억하게 해 주는 작은 부품"),
  word("데이터센터", "data center", /데이터\s?센터/, "컴퓨터 수천 대를 모아 두고 쉬지 않고 돌리는 큰 건물"),
  word("프롬프트", "prompt", /프롬프트/, "AI에게 일을 부탁하는 말"),
  word("워터마크", "watermark", /워터마크/, "AI로 만든 것임을 알아볼 수 있게 넣는 표시"),
  word("저작권", "copyright", /저작권/, "글, 그림, 노래를 만든 사람이 갖는 권리"),
  word("개인정보", "personal data", /개인\s?정보/, "이름, 주소, 얼굴처럼 누구인지 알 수 있는 정보"),
  word("알고리즘", "algorithm", /알고리즘/, "문제를 풀어 가는 순서와 방법"),
  word("언어모델", "language model", /언어\s?모델|LLM/i, "많은 글을 읽고 다음에 올 말을 고르며 글을 쓰는 AI"),
  word("코딩", "coding", /코딩/, "컴퓨터가 알아듣는 말로 할 일을 적는 것"),
];

/** The words of the list a headline uses. */
export const aiWordsIn = (title: string) => AI_WORDS.filter((w) => w.find.test(title));

export const WORD_ROUNDS = 5;
export const BLANK = "◯◯◯";
export type WordRound = { word: AiWord; choices: AiWord[]; /** Missing when no headline of today uses the word. */ news?: { blanked: string; title: string; source?: string; link?: string } };

/** Today's headlines first; when there are too few, the rest asks for the meaning alone. */
export function wordRounds(items: FeedItem[], rnd: () => number = Math.random): WordRound[] {
  const out: WordRound[] = [];
  const add = (w: AiWord, news?: WordRound["news"], also: AiWord[] = []) => {
    // a word that is still readable in the headline would be a silly choice
    const others = shuffle(AI_WORDS.filter((x) => x !== w && !also.includes(x)), rnd).slice(0, 2);
    out.push({ word: w, news, choices: shuffle([w, ...others], rnd) });
  };
  for (const it of shuffle(items, rnd)) {
    if (out.length === WORD_ROUNDS) return out;
    if (isHeavy(it.title, it.sub)) continue;
    const here = aiWordsIn(it.title);
    const w = here.find((x) => !out.some((r) => r.word === x));
    if (!w) continue;
    const blanked = it.title.replace(new RegExp(w.find.source, `g${w.find.flags}`), BLANK);
    add(w, { blanked, title: it.title, source: it.sub, link: it.link }, here);
  }
  for (const w of shuffle(AI_WORDS, rnd)) if (out.length < WORD_ROUNDS && !out.some((r) => r.word === w)) add(w);
  return out;
}
