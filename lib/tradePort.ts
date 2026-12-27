import { josa, shuffle } from "./cookRecipes";

/**
 * The harbour of the economy hall: carry one kind of thing out, another kind back, and sell each where it is dear.
 * No React and no stores, so `npm test` can check it. Islands, prices and money are made up.
 */
export const VOYAGES = 4;
/** Boxes the ship holds each way. */
export const BOXES = 10;
export const TARIFF = 0.3;

export type IsleId = "palm" | "snow";
export type OutId = "apple" | "toy" | "book";
export type BackId = "mango" | "coconut" | "shell" | "salmon" | "hat" | "sled";
export type EventId = "none" | "strong" | "weak" | "tariff" | "storm" | "harvest" | "craze";

/** `rate`: won for one unit of its money on an ordinary day. */
export const ISLES: Record<IsleId, { ko: string; emoji: string; money: string; rate: number; fare: number; back: BackId[]; line: string }> = {
  palm: { ko: "야자섬", emoji: "🌴", money: "조개", rate: 100, fare: 5000, back: ["mango", "coconut", "shell"], line: "덥고 비가 많아 과일이 잘 자라요. 사과나무는 못 자라요." },
  snow: { ko: "눈꽃섬", emoji: "❄️", money: "은별", rate: 200, fare: 8000, back: ["salmon", "hat", "sled"], line: "찬 바다에 연어가 많아요. 공장이 없어 장난감은 만들지 못해요." },
};
export const ISLE_IDS = Object.keys(ISLES) as IsleId[];

/** `home`: price in won at our harbour. `away`: price on each island, in its own money. */
export const OUT: Record<OutId, { ko: string; emoji: string; home: number; away: Record<IsleId, number> }> = {
  apple: { ko: "사과", emoji: "🍎", home: 1000, away: { palm: 25, snow: 9 } },
  toy: { ko: "장난감", emoji: "🤖", home: 3000, away: { palm: 40, snow: 23 } },
  book: { ko: "그림책", emoji: "📚", home: 2000, away: { palm: 24, snow: 13 } },
};
export const OUT_IDS = Object.keys(OUT) as OutId[];
export const BACK: Record<BackId, { ko: string; emoji: string; home: number; away: number }> = {
  mango: { ko: "망고", emoji: "🥭", home: 2200, away: 8 },
  coconut: { ko: "코코넛", emoji: "🥥", home: 2000, away: 12 },
  shell: { ko: "조개 목걸이", emoji: "📿", home: 2500, away: 20 },
  salmon: { ko: "연어", emoji: "🐟", home: 3600, away: 11 },
  hat: { ko: "털모자", emoji: "🧶", home: 2700, away: 9 },
  sled: { ko: "썰매", emoji: "🛷", home: 4300, away: 20 },
};

export type Voyage = {
  event: { id: EventId; isle: IsleId; out: OutId; back: BackId };
  rate: Record<IsleId, number>;
  fare: Record<IsleId, number>;
  outHome: Record<OutId, number>;
  outAway: Record<IsleId, Record<OutId, number>>;
  backHome: Record<BackId, number>;
  backAway: Record<BackId, number>;
};
export type Plan = { isle: IsleId; out: OutId; back: BackId };

const round = (n: number, to: number) => Math.round(n / to) * to;

export function newVoyage(id: EventId, rnd: () => number = Math.random): Voyage {
  const some = <T>(list: readonly T[]) => list[Math.floor(rnd() * list.length)];
  const wave = () => 0.92 + rnd() * 0.16;
  const isle = some(ISLE_IDS);
  // what the news is about is something people would have thought of carrying
  const event = { id, isle, out: isle === "palm" ? ("apple" as const) : ("toy" as const), back: id === "harvest" ? ISLES[isle].back[1] : ISLES[isle].back[id === "craze" ? 2 : 0] };
  const v: Voyage = {
    event,
    rate: { palm: ISLES.palm.rate, snow: ISLES.snow.rate },
    fare: { palm: ISLES.palm.fare, snow: ISLES.snow.fare },
    outHome: Object.fromEntries(OUT_IDS.map((g) => [g, round(OUT[g].home * wave(), 100)])) as Voyage["outHome"],
    outAway: Object.fromEntries(ISLE_IDS.map((i) => [i, Object.fromEntries(OUT_IDS.map((g) => [g, Math.round(OUT[g].away[i] * wave())]))])) as Voyage["outAway"],
    backHome: Object.fromEntries(Object.entries(BACK).map(([g, b]) => [g, round(b.home * wave(), 100)])) as Voyage["backHome"],
    backAway: Object.fromEntries(Object.entries(BACK).map(([g, b]) => [g, Math.round(b.away * wave())])) as Voyage["backAway"],
  };
  if (id === "strong") v.rate[isle] = ISLES[isle].rate * 1.3;
  if (id === "weak") v.rate[isle] = ISLES[isle].rate * 0.75;
  if (id === "storm") v.fare[isle] = ISLES[isle].fare * 3;
  if (id === "harvest") v.backAway[event.back] = Math.round(v.backAway[event.back] / 2);
  if (id === "craze") v.backHome[event.back] = round(v.backHome[event.back] * 1.6, 100);
  return v;
}

/** An ordinary day first, then different news each time. */
export const newSeason = (rnd: () => number = Math.random): Voyage[] =>
  (["none", ...shuffle(["strong", "weak", "tariff", "storm", "harvest", "craze"] as EventId[], rnd).slice(0, VOYAGES - 1)] as EventId[]).map((id) => newVoyage(id, rnd));

const taxed = (v: Voyage, isle: IsleId, g: OutId) => v.event.id === "tariff" && v.event.isle === isle && v.event.out === g;
/** Won for one box on the island, after its import tax. */
export const outWon = (v: Voyage, isle: IsleId, g: OutId) => Math.round(v.outAway[isle][g] * v.rate[isle] * (taxed(v, isle, g) ? 1 - TARIFF : 1));
/** Won paid for one box bought there. */
export const backWon = (v: Voyage, isle: IsleId, g: BackId) => Math.round(v.backAway[g] * v.rate[isle]);

export type Trip = { out: number; back: number; fare: number; profit: number };
export function sail(v: Voyage, { isle, out, back }: Plan): Trip {
  const o = (outWon(v, isle, out) - v.outHome[out]) * BOXES;
  const b = (v.backHome[back] - backWon(v, isle, back)) * BOXES;
  return { out: o, back: b, fare: v.fare[isle], profit: o + b - v.fare[isle] };
}
export function bestPlan(v: Voyage): Plan {
  const all = ISLE_IDS.flatMap((isle) => OUT_IDS.flatMap((out) => ISLES[isle].back.map((back): Plan => ({ isle, out, back }))));
  return all.reduce((a, b) => (sail(v, b).profit > sail(v, a).profit ? b : a));
}
/** 0 to 100: earned, next to the most that could be earned. */
export function seasonScore(done: { voyage: Voyage; plan: Plan }[]): number {
  const parts = done.map(({ voyage, plan }) => Math.max(0, sail(voyage, plan).profit) / sail(voyage, bestPlan(voyage)).profit);
  return Math.round((parts.reduce((a, b) => a + b, 0) / Math.max(1, parts.length)) * 100);
}

/** The news before setting out. */
export function newsLine(v: Voyage): string {
  const { id, isle, out, back } = v.event;
  const { ko, money, rate } = ISLES[isle];
  if (id === "strong") return `${ko} 돈이 비싸졌어요. 1${money}가 ${rate}원에서 ${v.rate[isle]}원이 됐어요.`;
  if (id === "weak") return `${ko} 돈이 싸졌어요. 1${money}가 ${rate}원에서 ${v.rate[isle]}원이 됐어요.`;
  if (id === "tariff") return `${ko}이 들여오는 ${OUT[out].ko}에 관세 ${TARIFF * 100}%를 매겨요.`;
  if (id === "storm") return `${ko} 가는 길에 폭풍이 와서 뱃삯이 세 배가 됐어요.`;
  if (id === "harvest") return `${ko}에 ${josa(BACK[back].ko, "이", "가")} 넘쳐서 값이 절반이 됐어요.`;
  if (id === "craze") return `우리 동네에서 ${josa(BACK[back].ko, "이", "가")} 크게 유행해요.`;
  return "바다가 잔잔해요. 값을 견주어 보고 떠나요.";
}

/** One word of trade that the news or the choice shows. */
export function tradeLesson(v: Voyage, plan: Plan): { word: string; say: string } {
  const { id, isle } = v.event;
  if (id === "strong") return { word: "환율", say: `그 나라 돈이 비싸지면 우리 물건을 팔 때는 원으로 더 많이 받아요. 대신 그곳 물건을 사 올 때는 더 많이 내요.` };
  if (id === "weak") return { word: "환율", say: `그 나라 돈이 싸지면 그곳 물건을 싸게 사 올 수 있어요. 대신 우리 물건을 팔 때는 원으로 덜 받아요.` };
  if (id === "tariff") return { word: "관세", say: `관세는 다른 나라에서 들어오는 물건에 붙는 세금이에요. 그만큼 파는 사람은 덜 받거나, 사는 사람은 더 내게 돼요.` };
  if (id === "storm") return { word: "운임", say: `물건값 차이가 커도 나르는 돈이 더 들면 남는 것이 없어요. ${plan.isle === isle ? "다른 섬으로 돌아가는 길도 견주어 봐요." : "뱃삯까지 견주어 본 것이 좋았어요."}` };
  if (id === "harvest") return { word: "공급", say: `물건이 넘치게 나오면 값이 내려가요. 싸진 곳에서 사서 모자란 곳에 파는 것이 무역이에요.` };
  if (id === "craze") return { word: "수요", say: `사려는 사람이 많아지면 값이 올라요. 유행은 금방 지나가니 다음 배에도 비쌀지는 알 수 없어요.` };
  return { word: "비교 우위", say: `나라마다 남보다 잘 만드는 것이 달라요. 잘하는 것을 만들어 바꾸면 양쪽 모두 더 넉넉해져요.` };
}
