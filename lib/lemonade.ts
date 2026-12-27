import { shuffle } from "./cookRecipes";

/**
 * The lemonade stand: five days of choosing a price and how many cups to make.
 * No React and no stores, so `npm test` can play it. Every customer has a highest price they would pay, spread
 * evenly between `low` and `high` for that weather, so demand is a straight line and can be explained afterwards.
 */
export const DAYS = 5;
export const START_MONEY = 30000;
/** Paid every day, however many cups are sold. */
export const RENT = 3000;
export const CUP_COST = 400;
export const LEMON_COST = 700;
/** What the stall across the street asks on its day. */
export const RIVAL_PRICE = 1500;
export const PRICES = { min: 300, max: 3500, step: 100 };
export const CUPS = { max: 90, step: 5 };
/** Lent at the start of a day when there is hardly anything left. */
export const LOAN = 10000;

export type WeatherId = "hot" | "sunny" | "cloudy" | "rainy";
export const WEATHER: Record<WeatherId, { emoji: string; ko: string; people: number; low: number; high: number }> = {
  hot: { emoji: "🥵", ko: "무더위", people: 70, low: 800, high: 3000 },
  sunny: { emoji: "☀️", ko: "맑음", people: 50, low: 700, high: 2600 },
  cloudy: { emoji: "☁️", ko: "흐림", people: 36, low: 600, high: 2200 },
  rainy: { emoji: "🌧️", ko: "비", people: 20, low: 500, high: 1800 },
};
export type EventId = "none" | "lemon" | "rival" | "sports";
export const EVENTS: Record<EventId, { emoji: string; ko: string }> = {
  none: { emoji: "🍋", ko: "오늘은 특별한 소식이 없어요." },
  lemon: { emoji: "📈", ko: `레몬값이 올라서 한 잔 재료비가 ${CUP_COST}원에서 ${LEMON_COST}원이 됐어요.` },
  rival: { emoji: "🏪", ko: `맞은편에 새 가게가 문을 열어 ${RIVAL_PRICE.toLocaleString("ko-KR")}원에 팔아요.` },
  sports: { emoji: "🏅", ko: "근처 학교에서 운동회를 해요. 지나가는 사람이 많아져요." },
};
export type Day = { weather: WeatherId; event: EventId };

/** The first day has no news. After that each kind of news comes once, in any order. */
export function newWeek(rnd: () => number = Math.random): Day[] {
  const weather = ["sunny" as const, ...shuffle<WeatherId>(["hot", "cloudy", "rainy", "sunny"], rnd)];
  const event = ["none" as const, ...shuffle<EventId>(["lemon", "rival", "sports", "none"], rnd)];
  return weather.map((w, i) => ({ weather: w, event: event[i] }));
}

export const cupCost = (d: Day) => (d.event === "lemon" ? LEMON_COST : CUP_COST);
export const peopleOn = (d: Day) => Math.round(WEATHER[d.weather].people * (d.event === "sports" ? 1.5 : 1));
/** How many people would buy at this price. */
export function wanted(d: Day, price: number) {
  const { low, high } = WEATHER[d.weather];
  const share = Math.min(1, Math.max(0, (high - price) / (high - low)));
  // dearer than across the street: only one in three still comes here
  const stay = d.event === "rival" && price > RIVAL_PRICE ? 1 / 3 : 1;
  return Math.round(peopleOn(d) * share * stay);
}

export type Sale = { price: number; cups: number; want: number; sold: number; income: number; stuff: number; profit: number };
export function sell(d: Day, price: number, cups: number): Sale {
  const want = wanted(d, price);
  const sold = Math.min(want, cups);
  const income = sold * price;
  const stuff = cups * cupCost(d);
  return { price, cups, want, sold, income, stuff, profit: income - stuff - RENT };
}

/** The most cups the money in the box can pay for, with the rent put aside. */
export const cupsFor = (d: Day, money: number) => Math.max(0, Math.min(CUPS.max, Math.floor((money - RENT) / cupCost(d) / CUPS.step) * CUPS.step));

/** The best that day could have been, for comparing. */
export function bestSale(d: Day, money = Infinity): Sale {
  let best = sell(d, PRICES.min, 0);
  const most = cupsFor(d, money);
  for (let price = PRICES.min; price <= PRICES.max; price += PRICES.step)
    for (let cups = 0; cups <= most; cups += CUPS.step) {
      const s = sell(d, price, cups);
      if (s.profit > best.profit) best = s;
    }
  return best;
}

/** What the day can teach: the one thing that cost the most. */
export function lessonOf(d: Day, s: Sale): { word: string; say: string } {
  const cost = cupCost(d);
  const n = (x: number) => x.toLocaleString("ko-KR");
  if (s.cups === 0) return { word: "고정비", say: `한 잔도 만들지 않아도 자릿세 ${n(RENT)}원은 나가요. 팔리는 양과 상관없이 드는 돈을 고정비라고 해요.` };
  if (s.price <= cost) return { word: "원가", say: `한 잔 만드는 데 ${n(cost)}원이 드는데 ${n(s.price)}원에 팔았어요. 원가보다 싸면 많이 팔수록 손해가 커져요.` };
  if (d.event === "rival" && s.price > RIVAL_PRICE) return { word: "경쟁", say: `맞은편보다 비싸서 손님 셋 중 둘은 그쪽으로 갔어요. 비슷한 것을 파는 가게가 생기면 값을 마음대로 올리기 어려워요.` };
  if (s.want < s.cups * 0.8) return { word: "공급", say: `${n(s.cups - s.sold)}잔이 남아서 버렸어요. 사려는 사람보다 많이 만들면 재료비 ${n((s.cups - s.sold) * cost)}원이 그대로 사라져요.` };
  if (s.want > s.cups * 1.25) return { word: "수요", say: `${n(s.want - s.sold)}명이 못 사고 돌아갔어요. 사려는 사람이 이렇게 많으면 더 만들거나 값을 조금 올려도 돼요.` };
  const best = bestSale(d);
  if (s.price > best.price + 300) return { word: "수요", say: "값이 비싸면 한 잔에서 남는 돈은 많지만 사는 사람이 줄어요. 조금 내렸다면 이익이 더 컸을 거예요." };
  if (s.price < best.price - 300) return { word: "이익", say: "많이 팔았지만 한 잔에서 남는 돈이 적었어요. 조금 올렸다면 덜 팔려도 이익이 더 컸을 거예요." };
  return { word: "이익", say: "값과 양이 잘 맞았어요. 판 돈에서 재료비와 자릿세를 모두 빼고 남은 것이 진짜 이익이에요." };
}

/** 0 to 100: this week's profit next to the best that could be done. About 85% of the best is already three stars. */
export function weekScore(week: { day: Day; sale: Sale; money: number }[]) {
  const mine = week.reduce((sum, d) => sum + d.sale.profit, 0);
  const best = week.reduce((sum, d) => sum + bestSale(d.day, d.money).profit, 0);
  if (best <= 0) return 0;
  return Math.round(Math.min(1, Math.max(0, mine / best / 0.94)) * 100);
}
