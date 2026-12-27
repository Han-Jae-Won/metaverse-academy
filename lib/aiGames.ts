/** Two games against small AIs that run in the browser: rock-paper-scissors and guessing an animal. */

/* ---------------- 가위바위보 ---------------- */

export type Hand = 0 | 1 | 2;
export const HANDS = [
  { name: "가위", emoji: "✌️" },
  { name: "바위", emoji: "✊" },
  { name: "보", emoji: "✋" },
];
/** 가위 < 바위 < 보 < 가위 */
export const beats = (h: Hand): Hand => ((h + 1) % 3) as Hand;
/** 1 when `me` wins, -1 when `ai` wins. */
export const outcome = (me: Hand, ai: Hand) => (me === ai ? 0 : beats(ai) === me ? 1 : -1);
export const RPS_ROUNDS = 10;

export type Reading = { hand: Hand; why: { after: Hand[]; seen: number; of: number } | null };
/** Reads the next hand off the player's habits: what usually came after the last two hands, or after the last one. */
export function readHabit(past: Hand[], rnd: () => number = Math.random): Reading {
  for (const back of [2, 1]) {
    if (past.length <= back) continue;
    const after = past.slice(-back);
    const next = [0, 0, 0];
    for (let i = back; i < past.length; i++) if (after.every((h, k) => past[i - back + k] === h)) next[past[i]]++;
    const of = next[0] + next[1] + next[2];
    const seen = Math.max(...next);
    // one sighting is no habit, and a tie tells nothing
    if (of >= 2 && next.filter((n) => n === seen).length === 1) return { hand: next.indexOf(seen) as Hand, why: { after, seen, of } };
  }
  return { hand: Math.floor(rnd() * 3) as Hand, why: null };
}

/* ---------------- 스무고개 ---------------- */

export const QUIZ = {
  legs: "다리가 네 개인가요?",
  heavy: "어른 사람보다 훨씬 무거운가요?",
  egg: "알을 낳나요?",
  leaf: "풀이나 잎을 주로 먹나요?",
  home: "집이나 농장에서 흔히 기르나요?",
  long: "목, 코, 귀 가운데 유난히 긴 곳이 있나요?",
  small: "손 위에 올라올 만큼 작나요?",
  stripe: "검은 줄무늬로 유명한가요?",
  water: "물속에서만 사나요?",
  fly: "하늘을 날 수 있나요?",
  meow: "야옹 하고 우나요?",
};
export type QuizId = keyof typeof QUIZ;
export type Beast = { name: string; emoji: string; yes: QuizId[] };
export const BEASTS: Beast[] = [
  { name: "개", emoji: "🐕", yes: ["legs", "home"] },
  { name: "고양이", emoji: "🐈", yes: ["legs", "home", "meow"] },
  { name: "토끼", emoji: "🐇", yes: ["legs", "home", "leaf", "long"] },
  { name: "소", emoji: "🐄", yes: ["legs", "home", "leaf", "heavy"] },
  { name: "사자", emoji: "🦁", yes: ["legs", "heavy"] },
  { name: "호랑이", emoji: "🐅", yes: ["legs", "heavy", "stripe"] },
  { name: "얼룩말", emoji: "🦓", yes: ["legs", "heavy", "stripe", "leaf"] },
  { name: "기린", emoji: "🦒", yes: ["legs", "heavy", "leaf", "long"] },
  { name: "악어", emoji: "🐊", yes: ["legs", "heavy", "egg"] },
  { name: "개구리", emoji: "🐸", yes: ["legs", "egg", "small"] },
  { name: "펭귄", emoji: "🐧", yes: ["egg"] },
  { name: "독수리", emoji: "🦅", yes: ["egg", "fly"] },
  { name: "참새", emoji: "🐦", yes: ["egg", "fly", "small"] },
  { name: "금붕어", emoji: "🐠", yes: ["egg", "small", "water", "home"] },
  { name: "고래", emoji: "🐋", yes: ["heavy", "water"] },
  { name: "박쥐", emoji: "🦇", yes: ["fly", "small"] },
];

export type Reply = { q: QuizId; yes: boolean };
export const stillFits = (replies: Reply[]) => BEASTS.filter((b) => replies.every((r) => b.yes.includes(r.q) === r.yes));
/** The question that splits what is left most evenly, so either answer rules out about half. */
export function bestQuestion(replies: Reply[]): QuizId | null {
  const left = stillFits(replies);
  let pick: QuizId | null = null;
  let gap = left.length;
  for (const q of Object.keys(QUIZ) as QuizId[]) {
    const yes = left.filter((b) => b.yes.includes(q)).length;
    const g = Math.abs(left.length - 2 * yes);
    if (g < gap) [pick, gap] = [q, g];
  }
  return pick;
}
