import { shuffle } from "./cookRecipes";

/** A month on one pay packet, in units of 10,000 won. No React and no stores, so `npm test` can check it. */
export const PAY = 200;
/** Paid whatever happens. */
export const FIXED: { ko: string; emoji: string; cost: number }[] = [
  { ko: "방값", emoji: "🏠", cost: 50 },
  { ko: "장보기", emoji: "🥬", cost: 30 },
  { ko: "전기·통신", emoji: "💡", cost: 15 },
  { ko: "교통비", emoji: "🚌", cost: 10 },
];
export const LEFT = PAY - FIXED.reduce((s, f) => s + f.cost, 0);
export const STEP = 5;

export type PurseId = "save" | "rainy" | "fun";
export type Purses = Record<PurseId, number>;
export const PURSES: { id: PurseId; ko: string; emoji: string; line: string }[] = [
  { id: "save", ko: "저금", emoji: "🐷", line: "앞날을 위해 모으는 돈" },
  { id: "rainy", ko: "비상금", emoji: "☂️", line: "갑자기 생기는 꼭 필요한 일" },
  { id: "fun", ko: "하고 싶은 것", emoji: "🎈", line: "외식, 놀이, 선물, 사고 싶은 것" },
];
export const purseSum = (p: Purses) => p.save + p.rainy + p.fun;

/** `skip` leaves a real need undone. `debt` is paid later, by instalments. */
export type Option = { say: string; cost: number; skip?: boolean; debt?: number; after: string };
export type Happening = { id: string; emoji: string; q: string; purse: "rainy" | "fun"; options: Option[] };
const need = (id: string, emoji: string, q: string, options: Option[]): Happening => ({ id, emoji, q, purse: "rainy", options });
const want = (id: string, emoji: string, q: string, options: Option[]): Happening => ({ id, emoji, q, purse: "fun", options });

export const NEEDS: Happening[] = [
  need("tooth", "🦷", "이가 아파요. 어떻게 할까요?", [
    { say: "치과에 가요", cost: 8, after: "일찍 치료해서 적은 돈으로 끝났어요." },
    { say: "참아 봐요", cost: 0, skip: true, after: "더 아파졌어요. 아픈 것을 미루면 나중에 돈도 더 들어요." },
  ]),
  need("shoes", "👟", "하나뿐인 운동화 밑창이 떨어졌어요.", [
    { say: "튼튼한 새 운동화를 사요", cost: 7, after: "날마다 신는 것이니 꼭 필요한 데 쓴 돈이에요." },
    { say: "수선집에서 고쳐요", cost: 2, after: "고쳐 쓰니 돈도 아끼고 쓰레기도 줄었어요." },
    { say: "그냥 신어요", cost: 0, skip: true, after: "비 오는 날 양말까지 젖었어요. 꼭 필요한 것은 미루지 않는 편이 나아요." },
  ]),
  need("phone", "📱", "휴대폰 화면이 깨져서 글자가 안 보여요.", [
    { say: "화면만 고쳐요", cost: 12, after: "다시 잘 보여요. 비상금은 이럴 때 쓰는 돈이에요." },
    { say: "최신 휴대폰을 할부로 사요", cost: 0, debt: 100, after: "지금 낸 돈은 없지만 다달이 갚을 돈 100만 원이 생겼어요. 할부도 빚이에요." },
  ]),
  need("fridge", "🧊", "냉장고가 시원하지 않아요.", [
    { say: "수리 기사님을 불러요", cost: 10, after: "부품 하나만 바꾸고 다시 시원해졌어요." },
    { say: "모르는 척해요", cost: 0, skip: true, after: "음식이 상해서 모두 버렸어요." },
  ]),
  need("glasses", "👓", "안경다리가 부러졌어요.", [
    { say: "안경점에서 고쳐요", cost: 5, after: "칠판도 길도 잘 보여요." },
    { say: "안 쓰고 지내요", cost: 0, skip: true, after: "글씨가 안 보여 머리가 아팠어요." },
  ]),
];
export const WANTS: Happening[] = [
  want("friend", "🎂", "친한 친구의 생일이에요.", [
    { say: "좋아할 책과 손 편지", cost: 2, after: "친구가 편지를 읽고 무척 기뻐했어요." },
    { say: "비싼 이어폰", cost: 15, after: "친구가 놀랐어요. 마음은 값으로만 전해지지 않아요." },
  ]),
  want("sale", "🏷️", "오늘만 반값! 필요하지는 않은 가방이 10만 원이에요.", [
    { say: "하루 더 생각해 봐요", cost: 0, after: "다음 날이 되니 별로 갖고 싶지 않았어요. 안 사면 100% 할인이에요." },
    { say: "반값이니 사요", cost: 10, after: "10만 원을 아낀 것이 아니라 10만 원을 쓴 거예요. 정말 오래 쓸 물건이라면 괜찮아요." },
  ]),
  want("deliver", "🍗", "피곤한 금요일이에요. 저녁은 어떻게 할까요?", [
    { say: "좋아하는 음식을 배달시켜요", cost: 3, after: "편하고 맛있었어요. 가끔이라면 좋은 즐거움이에요." },
    { say: "냉장고에 있는 것으로 볶음밥", cost: 0, after: "십 분 만에 뚝딱! 장 본 재료도 버리지 않았어요." },
  ]),
  want("show", "🎤", "좋아하는 가수가 공연을 해요.", [
    { say: "공연을 보러 가요", cost: 12, after: "오래 기억할 저녁이었어요. 봉투 안에서 쓰면 걱정 없이 즐길 수 있어요." },
    { say: "친구들과 집에서 영상을 봐요", cost: 1, after: "과자를 나눠 먹으며 신나게 따라 불렀어요." },
  ]),
  want("sub", "🔁", "자동 결제를 보니 거의 안 쓰는 구독이 세 개나 있어요.", [
    { say: "안 쓰는 것은 해지해요", cost: 1, after: "작은 돈도 달마다 나가면 커요. 하나만 남기고 정리했어요." },
    { say: "귀찮으니 그대로 둬요", cost: 4, after: "한 달에 4만 원이면 일 년에 48만 원이에요." },
  ]),
  want("cafe", "🧋", "이번 주에도 카페에 자주 가고 싶어요.", [
    { say: "두 번만 가고 나머지는 텀블러", cost: 1, after: "가끔 마시니 더 맛있었어요." },
    { say: "날마다 가요", cost: 4, after: "한 잔은 작아 보여도 모이면 커요. 그래서 봉투로 나눠 두면 알아보기 쉬워요." },
  ]),
  want("trip", "🚲", "주말에 친구들과 놀러 가기로 했어요.", [
    { say: "자전거와 도시락", cost: 2, after: "강바람을 맞으며 먹은 김밥이 최고였어요." },
    { say: "놀이공원", cost: 9, after: "하루 종일 신나게 놀았어요." },
  ]),
];
/** Two real needs come at odd moments among four wishes. */
export function newMonth(rnd: () => number = Math.random): Happening[] {
  const needs = shuffle(NEEDS, rnd);
  const wants = shuffle(WANTS, rnd);
  return [wants[0], needs[0], wants[1], wants[2], needs[1], wants[3]];
}

export type Month = { purses: Purses; debt: number; spent: Purses; /** Needs left undone. */ skipped: number; /** An unexpected need was paid out of savings or on credit. */ caught: boolean };
export const startMonth = (plan: Purses): Month => ({ purses: { ...plan }, debt: 0, spent: { save: 0, rainy: 0, fun: 0 }, skipped: 0, caught: false });

/** Pays from its own envelope first, then the other, then savings, and at last by card. `took` says where the rest came from. */
export function pay(m: Month, h: Happening, o: Option): { month: Month; took: { from: PurseId | "card"; n: number }[] } {
  const purses = { ...m.purses };
  const took: { from: PurseId | "card"; n: number }[] = [];
  let due = o.cost;
  for (const from of [h.purse, h.purse === "fun" ? "rainy" : "fun", "save"] as PurseId[]) {
    const n = Math.min(due, purses[from]);
    if (!n) continue;
    purses[from] -= n;
    due -= n;
    took.push({ from, n });
  }
  if (due) took.push({ from: "card", n: due });
  const outside = took.some((t) => t.from !== "rainy") || !!o.debt;
  return {
    took,
    month: {
      purses,
      debt: m.debt + due + (o.debt ?? 0),
      spent: { ...m.spent, [h.purse]: m.spent[h.purse] + o.cost },
      skipped: m.skipped + (o.skip ? 1 : 0),
      caught: m.caught || (h.purse === "rainy" && outside),
    },
  };
}

/** A tenth of the pay. */
export const SAVE_AIM = PAY / 10;
export type MonthHabit = { ko: string; points: number; max: number; tip: string };
export function monthHabits(m: Month): MonthHabit[] {
  return [
    { ko: "저금 지키기", max: 30, points: m.purses.save >= SAVE_AIM ? 30 : m.purses.save > 0 ? 15 : 0, tip: `월급의 10분의 1인 ${SAVE_AIM}만 원을 먼저 떼어 두고 끝까지 남겨 봐요.` },
    { ko: "비상금으로 해결하기", max: 20, points: m.caught || m.skipped ? 0 : 20, tip: "갑자기 생긴 일을 모두 비상금 봉투에서 내 봐요. 20만 원쯤이면 넉넉해요." },
    { ko: "꼭 필요한 일 챙기기", max: 20, points: Math.max(0, 20 - m.skipped * 10), tip: "몸이 아프거나 꼭 써야 할 물건은 미루지 않아요." },
    { ko: "빚 없이 살기", max: 20, points: m.debt ? 0 : 20, tip: "카드와 할부도 다음 달에 갚을 빚이에요." },
    { ko: "즐거움에도 쓰기", max: 10, points: m.spent.fun > 0 ? 10 : 0, tip: "하고 싶은 것에도 조금은 써야 오래 할 수 있어요." },
  ];
}
export const monthScore = (m: Month) => monthHabits(m).reduce((s, h) => s + h.points, 0);
