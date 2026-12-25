/**
 * The pizza shop's maths: what customers order, what they pay, and what to say about an answer.
 * No React and no stores here, so `npm test` can check every order.
 */
export type Frac = { n: number; d: number };
export type LevelId = "sprout" | "chef" | "master";
export type Topping = "pepperoni" | "mushroom";
export type Order = {
  /** What goes in the box. Two parts only at the master level, one per topping. */
  parts: { topping: Topping; frac: Frac }[];
  /** Ways the pizza can be cut today. */
  cuts: number[];
  /** Lines on the bill. At the master level the first one is the price of a whole pizza. */
  bill: { name: string; price: number }[];
  /** The bill shows the price of a whole pizza, so the price of the share has to be worked out. */
  byShare: boolean;
  total: number;
  paid: number;
};
export type Verdict = { ok: boolean; say: string };

export const CUSTOMERS = 5;
export const MONEY = [10000, 5000, 1000, 500, 100];

const f = (n: number, d: number): Frac => ({ n, d });
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export const simplest = ({ n, d }: Frac): Frac => f(n / gcd(n, d), d / gcd(n, d));
const add = (a: Frac, b: Frac) => simplest(f(a.n * b.d + b.n * a.d, a.d * b.d));
export const shareOf = (o: Order) => o.parts.map((p) => p.frac).reduce((a, b) => add(a, b));
export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
export const changeOf = (o: Order) => o.paid - o.total;

/** Korean particles follow the last digit read aloud, which for "3/4" (사분의 삼) is the numerator. */
const closed = (n: number) => [0, 1, 3, 6, 7, 8].includes(n % 10);
const withJosa = ({ n, d }: Frac, [a, b]: [string, string]) => `${n}/${d}${closed(n) ? a : b}`;

const EN_COUNT = ["zero", "one", "two", "three", "four", "five", "six", "seven"];
const EN_PART: Record<number, [string, string]> = { 2: ["half", "halves"], 3: ["third", "thirds"], 4: ["quarter", "quarters"], 6: ["sixth", "sixths"], 8: ["eighth", "eighths"] };
export const fracEn = ({ n, d }: Frac) => (d === 2 ? "half" : `${EN_COUNT[n]} ${EN_PART[d][n > 1 ? 1 : 0]}`);
export const TOPPING_NAME: Record<Topping, string> = { pepperoni: "페퍼로니", mushroom: "버섯" };

/** The order in English. */
export function orderEn(o: Order) {
  if (o.parts.length === 1) {
    const { frac } = o.parts[0];
    return frac.d === 2 ? "Half a pizza, please." : `${fracEn(frac).replace(/^./, (c) => c.toUpperCase())} of a pizza, please.`;
  }
  return `${o.parts.map((p) => `${fracEn(p.frac)} ${p.topping}`).join(" and ")}, please.`.replace(/^./, (c) => c.toUpperCase());
}

type Rnd = () => number;
const pick = <T,>(list: T[], rnd: Rnd) => list[Math.floor(rnd() * list.length)];
function shuffle<T>(list: T[], rnd: Rnd) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const SPROUT = [f(1, 2), f(1, 3), f(2, 3), f(1, 4), f(3, 4)];
const CHEF = [f(1, 2), f(1, 3), f(2, 3), f(1, 4), f(3, 4), f(1, 6), f(5, 6), f(3, 8), f(5, 8), f(7, 8)];
const MASTER: [Frac, Frac][] = [
  [f(1, 2), f(1, 4)],
  [f(1, 2), f(1, 3)],
  [f(1, 3), f(1, 6)],
  [f(1, 2), f(1, 6)],
  [f(2, 3), f(1, 6)],
  [f(1, 4), f(3, 8)],
  [f(1, 2), f(3, 8)],
  [f(1, 2), f(1, 8)],
  [f(1, 4), f(1, 8)],
];
const DRINKS = [
  { name: "콜라", price: 1500 },
  { name: "사이다", price: 1200 },
  { name: "오렌지 주스", price: 1800 },
];

function sprout(frac: Frac, rnd: Rnd): Order {
  const total = pick([2, 3, 4, 6, 7, 8, 9], rnd) * 1000;
  return {
    parts: [{ topping: "pepperoni", frac }],
    cuts: [2, 3, 4],
    bill: [{ name: "피자", price: total }],
    byShare: false,
    total,
    paid: total < 5000 && rnd() < 0.5 ? 5000 : 10000,
  };
}

function chef(frac: Frac, rnd: Rnd): Order {
  const pizza = { name: "피자", price: 3000 + Math.floor(rnd() * 24) * 500 };
  const drink = pick(DRINKS, rnd);
  // an exact payment would leave nothing to work out
  if ((pizza.price + drink.price) % 10000 === 0) pizza.price += 500;
  const total = pizza.price + drink.price;
  return { parts: [{ topping: "pepperoni", frac }], cuts: [4, 6, 8], bill: [pizza, drink], byShare: false, total, paid: total < 10000 ? 10000 : 20000 };
}

function master([a, b]: [Frac, Frac], rnd: Rnd): Order {
  const flip = rnd() < 0.5;
  const parts: Order["parts"] = [
    { topping: flip ? "mushroom" : "pepperoni", frac: a },
    { topping: flip ? "pepperoni" : "mushroom", frac: b },
  ];
  const share = add(a, b);
  const priceOf = (whole: number) => (whole / share.d) * share.n;
  const whole = pick([12000, 16000, 18000, 24000].filter((p) => p % (share.d * 1000) === 0 && priceOf(p) % 10000 !== 0), rnd);
  const total = priceOf(whole);
  return { parts, cuts: [4, 6, 8], bill: [{ name: "피자 한 판", price: whole }], byShare: true, total, paid: Math.ceil(total / 10000) * 10000 };
}

/** One shift: five customers who all want something different. */
export function newShift(level: LevelId, rnd: Rnd = Math.random): Order[] {
  if (level === "master") return shuffle(MASTER, rnd).slice(0, CUSTOMERS).map((p) => master(p, rnd));
  const [list, make] = level === "sprout" ? ([SPROUT, sprout] as const) : ([CHEF, chef] as const);
  return shuffle(list, rnd).slice(0, CUSTOMERS).map((p) => make(p, rnd));
}

/** Can this many equal pieces make every part of the order? */
export const cutWorks = (o: Order, cut: number) => o.parts.every((p) => cut % p.frac.d === 0);

/** `counts` is how many slices carry each topping, in the order of `o.parts`. `tries` counts earlier misses. */
export function checkPizza(o: Order, cut: number, counts: number[], tries = 0): Verdict {
  const two = o.parts.length > 1;
  if (o.parts.every((p, i) => counts[i] * p.frac.d === p.frac.n * cut)) {
    const same = o.parts.find((p) => p.frac.d !== cut);
    if (!same) return { ok: true, say: `딱 맞아요! ${cut}조각 중에 ${counts[0]}조각이면 ${withJosa(f(counts[0], cut), ["이에요", "예요"])}.` };
    const n = (same.frac.n * cut) / same.frac.d;
    return { ok: true, say: `딱 맞아요! ${withJosa(f(n, cut), ["은", "는"])} ${withJosa(same.frac, ["과", "와"])} 크기가 같아요.` };
  }
  const bad = o.parts.find((p) => cut % p.frac.d !== 0);
  if (bad) {
    const good = o.cuts.find((c) => cutWorks(o, c))!;
    const why = `똑같은 ${cut}조각으로는 ${withJosa(bad.frac, ["을", "를"])} 만들 수 없어요.`;
    return { ok: false, say: tries ? `${why} ${good}조각으로 잘라 봐요.` : `${why} 다르게 잘라 볼까요?` };
  }
  const i = o.parts.findIndex((p, k) => counts[k] * p.frac.d !== p.frac.n * cut);
  const { frac, topping } = o.parts[i];
  const need = (frac.n * cut) / frac.d;
  const name = two ? `${TOPPING_NAME[topping]} ` : "";
  if (tries) return { ok: false, say: `${cut}조각을 ${frac.d}묶음으로 나누면 한 묶음은 ${cut / frac.d}조각이에요. ${name}${need}조각을 담아요.` };
  return { ok: false, say: `지금 ${name}조각은 ${cut}조각 중에 ${counts[i]}조각이에요. ${withJosa(frac, ["이", "가"])} 되려면 ${counts[i] < need ? "더 담아야" : "덜어야"} 해요.` };
}

export function checkChange(o: Order, given: number, tries = 0): Verdict {
  const change = changeOf(o);
  if (given === change) return { ok: true, say: `정확해요! ${won(o.paid)}에서 ${won(o.total)}을 빼면 ${won(change)}이에요.` };
  if (tries) {
    const sum = o.byShare
      ? `한 판 ${won(o.bill[0].price)}의 ${withJosa(shareOf(o), ["이라", "라"])} ${won(o.total)}이에요. `
      : o.bill.length > 1
        ? `모두 더하면 ${won(o.total)}이에요. `
        : "";
    return { ok: false, say: `${sum}${won(o.total)}에 얼마를 더하면 ${won(o.paid)}이 될까요? ${won(change)}이에요.` };
  }
  if (given > change) return { ok: false, say: "거스름돈이 너무 많아요. 가게가 손해를 봐요." };
  return { ok: false, say: "거스름돈이 모자라요. 손님이 더 받아야 해요." };
}

/** Points for one step, by how many misses came first. Ten steps make a shift, so a perfect one is 100. */
export const pointsFor = (misses: number) => (misses === 0 ? 10 : misses === 1 ? 5 : 2);
export const pizzaStars = (score: number) => (score >= 90 ? 3 : score >= 70 ? 2 : score >= 40 ? 1 : 0);
