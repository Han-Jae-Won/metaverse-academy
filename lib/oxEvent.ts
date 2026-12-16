"use client";

import { create } from "zustand";

/**
 * Synchronized hourly OX Quiz event (:00 ~ :05 every hour) + instant practice mode.
 * Players physically run their 3D avatar into the O (blue) or X (rose) floor zone!
 */
export type OxQuestion = {
  id: number;
  category: "영어" | "파이썬" | "세계" | "상식";
  q: string;
  answer: "O" | "X";
  explain: string;
};

export const OX_QUESTIONS: OxQuestion[] = [
  { id: 1, category: "파이썬", q: "파이썬에서 print(2 ** 3)의 결과는 6이다.", answer: "X", explain: "** 는 거듭제곱이므로 2 ** 3 = 8이에요." },
  { id: 2, category: "파이썬", q: "파이썬 리스트의 첫 번째 항목 인덱스는 0이다.", answer: "O", explain: "리스트 인덱스는 0부터 시작해요." },
  { id: 3, category: "파이썬", q: "파이썬에서 # 뒤에 쓴 글자는 실행되지 않는 주석이다.", answer: "O", explain: "# 뒤는 설명용 주석으로 실행을 건너뛰어요." },
  { id: 4, category: "파이썬", q: "len('Hello')의 결과는 4이다.", answer: "X", explain: "H-e-l-l-o 5글자라서 5가 나와요." },
  { id: 5, category: "파이썬", q: "파이썬에서 10 // 3의 결과는 3이다.", answer: "O", explain: "// 는 나눗셈의 정수 몫만 구해요." },
  { id: 6, category: "파이썬", q: "파이썬에서 변수의 이름으로 숫자 1st를 쓸 수 있다.", answer: "X", explain: "변수 이름은 숫자로 시작할 수 없어요." },
  { id: 7, category: "영어", q: "'Break a leg!'은 영어에서 '행운을 빌어!'라는 뜻으로 쓰인다.", answer: "O", explain: "무대 공연 전에 행운을 비는 관용 표현이에요." },
  { id: 8, category: "영어", q: "영어에서 'library'는 서점(책을 파는 곳)을 뜻한다.", answer: "X", explain: "library는 도서관, 서점은 bookstore예요." },
  { id: 9, category: "영어", q: "'Nice to meet you'는 처음 만난 사람에게 하는 인사다.", answer: "O", explain: "만나서 반갑다는 첫인사 표현이에요." },
  { id: 10, category: "영어", q: "go의 과거형은 goed이다.", answer: "X", explain: "불규칙 동사라서 went가 맞아요." },
  { id: 11, category: "영어", q: "'Piece of cake'은 '아주 쉽다'는 뜻이다.", answer: "O", explain: "식은 죽 먹기처럼 아주 쉬운 일을 뜻해요." },
  { id: 12, category: "영어", q: "영어로 '사과(과일)'와 '사과하다'는 스펠링이 같다.", answer: "X", explain: "과일은 apple, 사과하다는 apologize예요." },
  { id: 13, category: "세계", q: "에펠탑은 영국 런던에 있다.", answer: "X", explain: "에펠탑은 프랑스 파리의 상징이에요." },
  { id: 14, category: "세계", q: "자유의 여신상은 프랑스가 미국에 선물한 동상이다.", answer: "O", explain: "1886년 프랑스가 미국 독립 100주년을 기념해 선물했어요." },
  { id: 15, category: "세계", q: "마추픽추는 페루 안데스산맥에 있는 잉카 유적이다.", answer: "O", explain: "해발 2,400m가 넘는 고대 잉카 도시예요." },
  { id: 16, category: "세계", q: "시드니 오페라 하우스는 뉴질랜드에 있다.", answer: "X", explain: "호주(오스트레일리아) 시드니에 있어요." },
  { id: 17, category: "세계", q: "타지마할은 인도에 있는 하얀 대리석 건축물이다.", answer: "O", explain: "인도 아그라에 있는 유네스코 세계유산이에요." },
  { id: 18, category: "세계", q: "아프리카 대륙에는 피라미드가 없다.", answer: "X", explain: "이집트 기자 피라미드는 아프리카 북동부에 있어요." },
  { id: 19, category: "상식", q: "문어는 심장이 3개이다.", answer: "O", explain: "아가미용 2개와 몸 전체용 1개, 총 3개예요." },
  { id: 20, category: "상식", q: "지구에서 가장 큰 동물은 아프리카 코끼리다.", answer: "X", explain: "바다에 사는 대왕고래(흰긴수염고래)가 가장 커요." },
  { id: 21, category: "상식", q: "기린의 목뼈 개수는 사람과 같은 7개다.", answer: "O", explain: "뼈 하나하나가 길 뿐 개수는 7개로 같아요." },
  { id: 22, category: "상식", q: "판다는 주로 대나무를 먹고 산다.", answer: "O", explain: "하루 12시간 이상 대나무를 먹어요." },
  { id: 23, category: "상식", q: "펭귄은 북극에 살고 북극곰은 남극에 산다.", answer: "X", explain: "반대예요! 펭귄은 남반구(남극), 북극곰은 북극에 살아요." },
  { id: 24, category: "상식", q: "빛의 속도는 소리의 속도보다 빠르다.", answer: "O", explain: "번개가 먼저 보이고 천둥소리가 나중에 들려요." },
];

export const OX_REWARD = 15;
const ROUND_SEC = 45; // 30s pick + 15s reveal
const PICK_SEC = 30;
const ROUNDS_PER_EVENT = 5; // total 3m 45s every hour at :00

export type OxPhase = "off" | "pick" | "reveal";

export type OxSnapshot = {
  active: boolean;
  isPractice: boolean;
  phase: OxPhase;
  round: number; // 1..5
  totalRounds: number;
  secondsLeft: number;
  question: OxQuestion | null;
  roundKey: string;
  nextHourlyMin: number;
};

function hourlySnapshot(nowMs: number): OxSnapshot {
  const secInHour = Math.floor(nowMs / 1000) % 3600;
  const totalEventSec = ROUND_SEC * ROUNDS_PER_EVENT;
  const hourBucket = Math.floor(nowMs / 3600_000);
  const nextHourlyMin = Math.max(1, Math.ceil((3600 - secInHour) / 60));

  if (secInHour >= totalEventSec) {
    return {
      active: false,
      isPractice: false,
      phase: "off",
      round: 0,
      totalRounds: ROUNDS_PER_EVENT,
      secondsLeft: 0,
      question: null,
      roundKey: "",
      nextHourlyMin,
    };
  }
  const roundIdx = Math.floor(secInHour / ROUND_SEC);
  const inRound = secInHour % ROUND_SEC;
  const phase: OxPhase = inRound < PICK_SEC ? "pick" : "reveal";
  const secondsLeft = phase === "pick" ? PICK_SEC - inRound : ROUND_SEC - inRound;
  // Deterministic question selection so everyone on the server gets the exact same question at the exact same second
  const qIdx = (hourBucket * 7 + roundIdx * 5) % OX_QUESTIONS.length;
  return {
    active: true,
    isPractice: false,
    phase,
    round: roundIdx + 1,
    totalRounds: ROUNDS_PER_EVENT,
    secondsLeft,
    question: OX_QUESTIONS[qIdx],
    roundKey: `h-${hourBucket}-${roundIdx}`,
    nextHourlyMin,
  };
}

type OxStore = {
  practiceStartedAt: number | null;
  practiceSeed: number;
  myZone: "O" | "X" | null;
  judgedKeys: Record<string, "win" | "lose" | "miss">;
  startPractice: () => void;
  stopPractice: () => void;
  setMyZone: (z: "O" | "X" | null) => void;
  markJudged: (key: string, result: "win" | "lose" | "miss") => void;
};

export const useOxEvent = create<OxStore>((set) => ({
  practiceStartedAt: null,
  practiceSeed: 0,
  myZone: null,
  judgedKeys: {},
  startPractice: () =>
    set({
      practiceStartedAt: Date.now(),
      practiceSeed: Math.floor(Math.random() * OX_QUESTIONS.length),
      judgedKeys: {},
    }),
  stopPractice: () => set({ practiceStartedAt: null }),
  setMyZone: (myZone) => set((s) => (s.myZone === myZone ? s : { myZone })),
  markJudged: (key, result) => set((s) => ({ judgedKeys: { ...s.judgedKeys, [key]: result } })),
}));

export function getOxSnapshot(practiceStartedAt: number | null, practiceSeed: number, nowMs = Date.now()): OxSnapshot {
  const live = hourlySnapshot(nowMs);
  if (live.active) return live;
  if (!practiceStartedAt) return live;

  const elapsed = Math.floor((nowMs - practiceStartedAt) / 1000);
  const practiceRoundSec = 22; // snappy 14s pick + 8s reveal for instant tryout
  const practicePickSec = 14;
  const totalRounds = 3;
  if (elapsed >= practiceRoundSec * totalRounds) {
    return { ...live, active: false };
  }
  const roundIdx = Math.floor(elapsed / practiceRoundSec);
  const inRound = elapsed % practiceRoundSec;
  const phase: OxPhase = inRound < practicePickSec ? "pick" : "reveal";
  const secondsLeft = phase === "pick" ? practicePickSec - inRound : practiceRoundSec - inRound;
  const qIdx = (practiceSeed + roundIdx * 3) % OX_QUESTIONS.length;
  return {
    active: true,
    isPractice: true,
    phase,
    round: roundIdx + 1,
    totalRounds,
    secondsLeft,
    question: OX_QUESTIONS[qIdx],
    roundKey: `p-${practiceStartedAt}-${roundIdx}`,
    nextHourlyMin: live.nextHourlyMin,
  };
}
