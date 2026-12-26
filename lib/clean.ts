/**
 * Hides swear words in text that other visitors will see: chat, nicknames, guestbook, ranking.
 * The list aims at words that are rude on their own. Everyday words that merely contain the same
 * letters ("다시 발표", "새끼 고양이", "class") must stay readable, so check scripts/clean.test.mjs when adding.
 */

/** Marks people put between letters to slip past the filter: 씨.발, 씨1발. Spaces are handled apart. */
const GAP = "[^\\p{L}\\s]{0,3}";
const spread = (word: string) => [...word].join(GAP);

/** Hidden wherever they appear, also with marks in between. */
const ANYWHERE = [
  "씨팔", "씨빨", "씨뻘", "쒸발", "쉬발", "슈발", "씨부럴", "시부럴", "씹새", "씹년", "씹놈", "씹할",
  "병신", "븅신", "빙신", "지랄", "옘병", "엠창", "니미럴", "느금마", "니애미", "니애비", "느개비",
  "개새끼", "개색기", "개색끼", "개쉐", "개자식", "새끼야", "새끼들아", "호로새끼",
  "좆", "좃같", "존나", "졸라게", "꺼져라", "뒤져라", "뒤질래", "뒈져", "죽여버", "죽여 버",
  "미친놈", "미친년", "썅", "쌍놈", "쌍년", "창녀", "걸레년", "화냥년", "섹스", "포르노", "보지년", "젖탱",
  "ㅅㅂ", "ㅆㅂ", "ㅂㅅ", "ㅄ", "ㅈㄹ", "ㅈㄴ", "ㄲㅈ", "ㄷㅊ", "ㅗㅗ",
];
const ENGLISH_ANYWHERE = ["fuck", "shit", "bitch", "asshole", "bastard", "nigger", "nigga", "faggot", "tlqkf", "qudtls", "whore", "porn"];
/** Short English words that live inside harmless ones (class, Essex, peacock), so only whole words count. */
const ENGLISH_WORDS = ["ass", "dick", "cock", "cunt", "pussy", "slut", "sex", "sexy", "wtf", "stfu", "kys", "fck"];
/** 시발, 씨발 also show up across everyday words: 날씨발표, 다시발견, 시발점. */
const AFTER_SI = "[점역표음사생전행견레매휘굴달명]";

/** Rude words with a harmless twin: 전염병, 건강간식, 이야동물, 위기가 닥쳐오다, 고양이새끼. */
const WITH_TWINS = [`(?<!전)${spread("염병")}`, `(?<!건)${spread("강간")}`, `${spread("야동")}(?!물)`, `${spread("닥쳐")}(?![오온올왔])`, `(?<![가-힣])[이저그]${GAP}새${GAP}끼`];

const RULES = [
  ...ANYWHERE.map((w) => new RegExp(spread(w), "giu")),
  ...ENGLISH_ANYWHERE.map((w) => new RegExp(spread(w), "giu")),
  ...WITH_TWINS.map((r) => new RegExp(r, "giu")),
  new RegExp(`(?<![a-z])(?:${ENGLISH_WORDS.join("|")})(?![a-z])`, "giu"),
  new RegExp(`(?<![가-힣])[시씨]${GAP}발(?![점역])|[시씨]발(?!${AFTER_SI})`, "giu"),
  // Spelled with spaces, as a word of its own: "씨 발", "병 신", "ㅅ ㅂ".
  /(?<![\p{L}\d])(?:[시씨]\s+발|병\s+신|개\s+새\s*끼|지\s+랄|존\s+나|ㅅ\s+ㅂ|ㅂ\s+ㅅ)(?!\p{L})/giu,
];

export function clean(s: string, maxLen: number) {
  let out = s
    .normalize("NFC")
    // Invisible characters would split a word without anyone seeing it. (Emoji keep their joiners.)
    .replace(/[\u00ad\u200b\u200c\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]|(?<=\p{L})\u200d(?=\p{L})/gu, "")
    .trim()
    .slice(0, maxLen);
  for (const r of RULES) out = out.replace(r, (m) => "♡".repeat(m.length));
  return out;
}
