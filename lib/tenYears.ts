import { shuffle } from "./cookRecipes";

/**
 * Ten years of saving in three baskets. Everything here is made up: no real company, rate or index.
 * No React and no stores, so `npm test` can play it. Stars are for habits, never for how much money luck brought.
 */
export const YEARS = 10;
/** Saved every year, in units of 10,000 won. */
export const YEARLY = 100;
/** What a sudden bill costs, and so the money worth keeping within reach. */
export const BILL = 100;

export type BasketId = "deposit" | "fund" | "stock";
export const BASKETS: { id: BasketId; emoji: string; ko: string; en: string; line: string; color: string }[] = [
  { id: "deposit", emoji: "🏦", ko: "예금", en: "deposit", line: "이자는 적지만 줄지 않고, 바로 꺼내 쓸 수 있어요", color: "#2a78d6" },
  { id: "fund", emoji: "🧺", ko: "여러 회사 묶음", en: "fund", line: "수백 개 회사에 나눠 담아요. 오르내려요", color: "#1baf7a" },
  { id: "stock", emoji: "🐰", ko: "달토끼 식품 주식", en: "stock", line: "한 회사예요. 크게 오르거나 크게 떨어져요", color: "#c98500" },
];
/** Tenths of all the money, adding up to ten. */
export type Split = Record<BasketId, number>;
export const FIRST_SPLIT: Split = { deposit: 10, fund: 0, stock: 0 };
export const splitSum = (s: Split) => s.deposit + s.fund + s.stock;

export type Year = { deposit: number; fund: number; stock: number; prices: number; bill: string | null };
// More cards than years, so no two games are alike and ten years can also end badly.
const FUND = [26, 21, 18, 15, 12, 10, 8, 6, 4, 2, -2, -6, -11, -17, -28, 9];
const STOCK = [90, 55, 40, 28, 20, 14, 8, 3, -4, -9, -16, -24, -33, -45, -80, 18];
const BILLS = ["냉장고가 고장 나서 새로 샀어요.", "이가 아파서 치과 치료를 받았어요.", "이사하면서 돈이 들었어요.", "노트북이 망가져서 새로 샀어요."];

export function newDecade(rnd: () => number = Math.random): Year[] {
  const fund = shuffle(FUND, rnd);
  const stock = shuffle(STOCK, rnd);
  const deposit = shuffle([2, 2.5, 3, 3, 3.5, 4, 3, 2.5, 2, 3], rnd);
  const prices = shuffle([1.5, 2, 2, 2.5, 3, 4.5, 2.5, 2, 3, 2], rnd);
  const bills = shuffle(BILLS, rnd);
  // one bill in the first half and one in the second, never in the first two years
  const at = [2 + Math.floor(rnd() * 3), 5 + Math.floor(rnd() * 4)];
  return Array.from({ length: YEARS }, (_, i) => ({ deposit: deposit[i], fund: fund[i], stock: stock[i], prices: prices[i], bill: at.includes(i) ? bills[at.indexOf(i)] : null }));
}

export type Money = Record<BasketId, number>;
export const totalOf = (m: Money) => m.deposit + m.fund + m.stock;
export const NOTHING: Money = { deposit: 0, fund: 0, stock: 0 };

export type YearResult = {
  /** In the baskets at the start of the year, after sharing it out. */
  start: Money;
  end: Money;
  /** Sold from the other baskets because the deposit could not pay the bill. */
  sold: number;
};

/** One year: add this year's savings, share it all out, let the year pass, pay the bill if there is one. */
export function playYear(before: Money, split: Split, y: Year): YearResult {
  const all = totalOf(before) + YEARLY;
  const start: Money = { deposit: (all * split.deposit) / 10, fund: (all * split.fund) / 10, stock: (all * split.stock) / 10 };
  const end: Money = { deposit: start.deposit * (1 + y.deposit / 100), fund: start.fund * (1 + y.fund / 100), stock: start.stock * (1 + y.stock / 100) };
  let sold = 0;
  if (y.bill) {
    const cash = Math.min(end.deposit, BILL);
    end.deposit -= cash;
    // the rest comes out of the other two, in step with what is in them
    const rest = end.fund + end.stock;
    sold = Math.min(BILL - cash, rest);
    if (sold > 0) {
      const keep = 1 - sold / rest;
      end.fund *= keep;
      end.stock *= keep;
    }
  }
  return { start, end, sold };
}

/** Money needed now to buy what the savings of every year could have bought, bills taken out: the line to beat. */
export function pricesLine(years: Year[]): number[] {
  let need = 0;
  return years.map((y) => (need = Math.max(0, (need + YEARLY) * (1 + y.prices / 100) - (y.bill ? BILL : 0))));
}
/** The same ten years with everything in one basket. */
export function alone(id: BasketId, years: Year[]): number[] {
  let m = NOTHING;
  const split = { deposit: 0, fund: 0, stock: 0, [id]: 10 };
  return years.map((y) => totalOf((m = playYear(m, split, y).end)));
}

export function newsOf(y: Year): string[] {
  const { fund: f, stock: s } = y;
  return [
    f >= 15 ? "경기가 좋아서 많은 회사가 돈을 잘 벌었어요." : f >= 3 ? "회사들이 조금씩 자랐어요." : f > -8 ? "경기가 주춤해서 값이 조금 내렸어요." : f > -20 ? "수출이 줄고 걱정이 커져서 값이 떨어졌어요." : "세계 경제가 크게 흔들려 거의 모든 회사 값이 떨어졌어요.",
    s >= 40 ? "달토끼 식품의 새 떡이 온 나라에서 유행했어요." : s >= 5 ? "달토끼 식품이 가게를 몇 곳 더 열었어요." : s > -15 ? "달토끼 식품의 신제품이 기대만큼 팔리지 않았어요." : s > -60 ? "달토끼 식품이 경쟁 회사에 손님을 빼앗겼어요." : "달토끼 식품 공장이 문을 닫을 뻔했어요. 한 회사에는 이런 일도 생겨요.",
  ];
}

export type Habit = { id: "cash" | "spread" | "know"; ko: string; points: number; max: number; say: string };
/** `right` is how many of the closing questions were answered at the first try. */
export function habitsOf(played: { split: Split; result: YearResult }[], right: number): Habit[] {
  // the first year cannot fill a purse and spread out as well, so habits are looked at from the second
  const later = played.slice(1);
  const cash = later.filter((p) => p.result.start.deposit >= BILL).length / later.length;
  const spread = later.filter((p) => p.split.stock <= 2).length / later.length;
  return [
    { id: "cash", ko: "비상금 두기", points: Math.round(cash * 40), max: 40, say: cash === 1 ? "갑자기 쓸 돈을 늘 예금에 남겨 두었어요." : `예금에 ${BILL}만 원이 안 되는 해가 있었어요. 급하면 값이 떨어진 때라도 팔아야 해요.` },
    { id: "spread", ko: "한 회사에 몰지 않기", points: Math.round(spread * 30), max: 30, say: spread === 1 ? "한 회사에 전체의 20%를 넘게 넣지 않았어요." : "한 회사에 20%를 넘게 넣은 해가 있었어요. 그 회사가 어려워지면 내 돈도 함께 줄어요." },
    { id: "know", ko: "마무리 문제", points: Math.round((right / QUESTIONS.length) * 30), max: 30, say: `${QUESTIONS.length}문제 가운데 ${right}문제를 한 번에 맞혔어요.` },
  ];
}

export const QUESTIONS: { q: string; options: string[]; why: string }[] = [
  { q: "예금 이자가 2%인데 물가가 3% 올랐어요. 내 돈으로 살 수 있는 물건은 어떻게 될까요?", options: ["조금 줄어요", "조금 늘어요", "그대로예요"], why: "돈은 2% 늘었지만 물건값이 3% 올라서 살 수 있는 양은 줄어요. 이자를 볼 때는 물가도 함께 봐요." },
  { q: "100만 원을 해마다 10%씩 2년 동안 복리로 불리면 얼마가 될까요?", options: ["121만 원", "120만 원", "110만 원"], why: "첫해에 110만 원, 둘째 해에는 110만 원의 10%인 11만 원이 붙어요. 이자에도 이자가 붙는 것이 복리예요." },
  { q: "여러 회사에 나누어 담으면 무엇이 좋을까요?", options: ["한 회사가 망해도 덜 잃어요", "절대로 손해를 보지 않아요", "늘 가장 많이 벌어요"], why: "이것을 분산 투자라고 해요. 덜 흔들리지만, 경제 전체가 나쁠 때는 함께 떨어질 수 있어요." },
];
