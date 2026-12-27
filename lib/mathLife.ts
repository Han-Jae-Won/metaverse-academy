import { int, pick, round, shuffle, type LevelId, type Rnd, type Verdict } from "./mathKit";
import { won } from "./pizzaMath";

/**
 * Everyday maths: shopping, keeping time, sharing. Each question is a small scene with one answer.
 * To add a kind of question, add a function to KINDS; `npm test` checks what it makes.
 */
export type LifeGame = "deal" | "clock" | "share";
export type Tag = { emoji: string; name: string; note?: string; price?: string };
export type LifeQ = {
  ask: string;
  /** Things with price tags or facts, or clocks that show the times given. */
  tags: Tag[];
  clocks?: { name: string; t: number }[];
  /** A number is typed, a time is set by turning a clock from `from`, and a pick compares two costs for the same amount. */
  want: { kind: "number"; n: number; unit: Unit } | { kind: "time"; t: number; from: number } | { kind: "pick"; options: [string, string]; right: 0 | 1; cost: [number, number] };
  /** What to think about after one miss, and the whole way after two. */
  tip: string;
  work: string;
};
type Unit = keyof typeof IS;
/** How each unit ends a sentence. */
const IS = { 원: "이에요", 분: "이에요", 주: "예요", g: "이에요", mL: "예요", km: "예요", 상자: "예요", 걸음: "이에요" };

/** Minutes since midnight; every scene stays inside one afternoon, so nothing wraps around. */
export const DAY = { from: 12 * 60, to: 22 * 60 };
export function clockText(t: number) {
  const [h, m] = [Math.floor(t / 60), t % 60];
  return `${h < 12 ? "오전" : "오후"} ${h % 12 || 12}시${m ? ` ${m}분` : ""}`;
}
export function spanText(min: number) {
  const [h, m] = [Math.floor(min / 60), min % 60];
  return [h && `${h}시간`, m && `${m}분`].filter(Boolean).join(" ");
}
const num = (n: number, unit: Unit): LifeQ["want"] => ({ kind: "number", n, unit });
/** 1,234 without a unit. */
const c = (n: number) => n.toLocaleString("ko-KR");

const FOOD: [string, string, number, number][] = [
  // emoji, name, lowest and highest price in hundreds of won
  ["🍎", "사과", 8, 15],
  ["🥛", "우유", 15, 29],
  ["🍞", "식빵", 25, 38],
  ["🥚", "달걀 한 판", 60, 79],
  ["🍌", "바나나", 28, 45],
  ["🥒", "오이", 7, 12],
  ["🍜", "라면", 9, 14],
];
const GOODS: [string, string, number[]][] = [
  ["👟", "운동화", [40000, 50000, 60000, 80000]],
  ["🎒", "가방", [30000, 40000, 60000]],
  ["🧥", "겉옷", [50000, 70000, 90000]],
  ["📚", "책", [12000, 15000, 18000, 20000]],
  ["⚽", "축구공", [20000, 24000, 32000]],
  ["🎧", "헤드폰", [36000, 48000, 60000]],
];

type Make = (rnd: Rnd) => LifeQ;

const deal: Record<LevelId, Make[]> = {
  sprout: [
    (r) => {
      const [emoji, name, lo, hi] = pick(FOOD.filter((f) => f[2] < 16), r);
      const [p, n] = [int(r, lo, hi) * 100, int(r, 2, 5)];
      return { ask: `${josaWord(name, "을", "를")} ${n}개 사면 얼마일까요?`, tags: [{ emoji, name, note: "1개", price: won(p) }], want: num(p * n, "원"), tip: "한 개 값을 산 개수만큼 곱해요.", work: `${c(p)} × ${n} = ${c(p * n)}` };
    },
    (r) => {
      const two = shuffle(FOOD, r).slice(0, 2).map(([emoji, name, lo, hi]) => ({ emoji, name, p: int(r, lo, hi) * 100 }));
      const sum = two[0].p + two[1].p;
      return { ask: "두 가지를 모두 사면 얼마일까요?", tags: two.map(({ emoji, name, p }) => ({ emoji, name, price: won(p) })), want: num(sum, "원"), tip: "천 원 자리끼리, 백 원 자리끼리 더하면 쉬워요.", work: `${c(two[0].p)} + ${c(two[1].p)} = ${c(sum)}` };
    },
    (r) => {
      const [emoji, name, lo, hi] = pick(FOOD, r);
      const p = int(r, lo, hi) * 100 + (r() < 0.5 ? 50 : 0);
      return { ask: "10,000원을 내면 거스름돈은 얼마일까요?", tags: [{ emoji, name, price: won(p) }, { emoji: "💵", name: "낸 돈", price: won(10000) }], want: num(10000 - p, "원"), tip: "산 값에서 얼마를 더하면 10,000원이 되는지 생각해요.", work: `10,000 − ${c(p)} = ${c(10000 - p)}` };
    },
  ],
  chef: [
    (r) => {
      const [emoji, name, prices] = pick(GOODS, r);
      const [p, d] = [pick(prices, r), pick([10, 20, 25, 30, 50], r)];
      const off = (p * d) / 100;
      return { ask: "할인한 값은 얼마일까요?", tags: [{ emoji, name, note: `${d}% 할인`, price: won(p) }], want: num(p - off, "원"), tip: `10%는 10으로 나눈 값이에요. ${d}%만큼을 구해서 빼요.`, work: `깎아 주는 돈은 ${c(off)}원, ${c(p)} − ${c(off)} = ${c(p - off)}` };
    },
    (r) => {
      const [emoji, name, prices] = pick(GOODS, r);
      const [p, d] = [pick(prices, r), pick([5, 15, 20, 40], r)];
      return { ask: "얼마를 아낄까요?", tags: [{ emoji, name, note: `${d}% 할인`, price: won(p) }], want: num((p * d) / 100, "원"), tip: `10%는 ${c(p / 10)}원이에요. 5%는 그 절반이고요.`, work: `${c(p)} × ${d} ÷ 100 = ${c((p * d) / 100)}` };
    },
    (r) => {
      const [emoji, name, prices] = pick(GOODS, r);
      const p = pick(prices, r);
      const cut = pick([10, 20, 30], r);
      const coupon = pick([1000, 2000, 3000], r);
      const mid = p - (p * cut) / 100;
      return { ask: "할인을 받고 쿠폰까지 쓰면 얼마일까요?", tags: [{ emoji, name, note: `${cut}% 할인`, price: won(p) }, { emoji: "🎟️", name: "쿠폰", price: `${c(coupon)}원 빼기` }], want: num(mid - coupon, "원"), tip: "먼저 할인한 값을 구하고, 거기서 쿠폰만큼 빼요.", work: `할인한 값 ${c(mid)}원, ${c(mid)} − ${c(coupon)} = ${c(mid - coupon)}` };
    },
  ],
  master: [
    // the same thing in two sizes
    (r) => {
      // the last two are what 100 g, 100 mL or 1 kg may cost, in tens of won
      const [emoji, name, unit, small, big, low, high] = pick([["🥛", "우유", "mL", 500, 1000, 25, 33], ["🧃", "주스", "mL", 300, 1500, 20, 35], ["🍚", "쌀", "kg", 4, 10, 280, 360], ["🧴", "샴푸", "mL", 400, 1000, 100, 160], ["🥜", "땅콩", "g", 200, 500, 120, 190]] as [string, string, string, number, number, number, number][], r);
      const per = unit === "kg" ? 1 : 100;
      const base = int(r, low, high) * 10;
      const shift = pick([-0.2, -0.1, 0.1, 0.2], r);
      const other = Math.round((base * (1 + shift)) / 10) * 10;
      const cost: [number, number] = [base, other];
      const size = (n: number) => `${c(n)}${unit}`;
      const right = base < other ? 0 : 1;
      return {
        ask: "어느 쪽이 더 싼 편일까요?",
        tags: [small, big].map((n, i) => ({ emoji, name: `${name} ${size(n)}`, price: won((cost[i] * n) / per) })),
        want: { kind: "pick", options: [size(small), size(big)], right, cost },
        tip: `${size(per)}에 얼마인지로 바꿔서 비교해요.`,
        work: `${size(per)}에 ${c(base)}원과 ${c(other)}원이라 ${size([small, big][right])} 쪽이 싸요`,
      };
    },
    // 1+1 and 2+1 against a percentage
    (r) => {
      const plus = pick([1, 2], r);
      const n = plus + 1;
      const d = pick(plus === 1 ? [30, 40, 60] : [20, 30, 40, 50], r);
      const [emoji, name] = pick([["🍪", "과자"], ["🧦", "양말"], ["🧼", "비누"], ["🍫", "초콜릿"]], r);
      const p = pick([1000, 2000, 3000], r);
      const cost: [number, number] = [p * plus, (p * n * (100 - d)) / 100];
      const options: [string, string] = [`${plus}+1 행사`, `${d}% 할인`];
      const right = cost[0] < cost[1] ? 0 : 1;
      return {
        ask: `${name} ${n}개를 살 때 어느 쪽이 쌀까요?`,
        tags: options.map((note) => ({ emoji, name, note, price: `1개 ${won(p)}` })),
        want: { kind: "pick", options, right, cost },
        tip: `${plus}+1은 ${plus}개 값으로 ${n}개를 받는 거예요. ${n}개 값을 각각 구해요.`,
        work: `${plus}+1은 ${c(cost[0])}원, ${d}% 할인은 ${c(cost[1])}원이라 ${options[right]} 쪽이 싸요`,
      };
    },
    // a price that is cut twice is not cut by the sum
    (r) => {
      const [emoji, name, prices] = pick(GOODS, r);
      const p = pick(prices, r);
      const [a, b] = pick([[20, 10], [30, 20], [50, 10], [50, 20], [10, 10]], r);
      const real = a + b - (a * b) / 100;
      // the plain sum, which is more than the two cuts really take, or a round number just below them
      const once = pick([a + b, Math.ceil(real / 5) * 5 - 5], r);
      const cost: [number, number] = [(p * (100 - a) * (100 - b)) / 10000, (p * (100 - once)) / 100];
      const options: [string, string] = [`${a}% 할인 뒤 또 ${b}%`, `한 번에 ${once}%`];
      const right = cost[0] < cost[1] ? 0 : 1;
      return {
        ask: "어느 가게가 더 쌀까요?",
        tags: options.map((note) => ({ emoji, name, note, price: won(p) })),
        want: { kind: "pick", options, right, cost },
        tip: `두 번째 ${b}%는 이미 깎인 값에서 깎아 줘요. 두 값을 각각 구해 봐요.`,
        work: `${c(cost[0])}원과 ${c(cost[1])}원이라 ${options[right]} 쪽이 싸요`,
      };
    },
  ],
};

const at = (r: Rnd, from: number, to: number) => int(r, from * 12, to * 12) * 5;

const clock: Record<LevelId, Make[]> = {
  sprout: [
    (r) => {
      const [emoji, name] = pick([["🍪", "쿠키가 다 구워져요"], ["🚌", "버스가 도착해요"], ["⚽", "축구가 끝나요"], ["🎬", "만화 영화가 끝나요"]], r);
      const [t, m] = [at(r, 13, 19), int(r, 2, 11) * 5];
      return time(t, m, `지금부터 ${m}분 뒤에 ${name}. 몇 시일까요?`, [{ emoji, name: "걸리는 시간", price: `${m}분` }], [{ name: "지금", t }]);
    },
  ],
  chef: [
    (r) => {
      const [emoji, name] = pick([["🎬", "영화"], ["🚄", "기차 여행"], ["🎡", "놀이공원"], ["🏊", "수영장"]], r);
      const [t, m] = [at(r, 13, 17), int(r, 14, 31) * 5];
      return time(t, m, `${name} 시간은 ${spanText(m)}이에요. 끝나면 몇 시일까요?`, [{ emoji, name: "걸리는 시간", price: spanText(m) }], [{ name: "시작", t }]);
    },
    (r) => {
      const [emoji, name] = pick([["📖", "책 읽기"], ["🚴", "자전거 타기"], ["😴", "낮잠"], ["🎹", "피아노 연습"]], r);
      const [t, m] = [at(r, 13, 18), int(r, 5, 22) * 5];
      const hour = Math.ceil((t + 1) / 60) * 60;
      return {
        ask: `${name}, 모두 몇 분 했을까요?`,
        tags: [{ emoji, name }],
        clocks: [{ name: "시작", t }, { name: "끝", t: t + m }],
        want: num(m, "분"),
        tip: "시작한 시각에서 다음 정각까지 먼저 세고, 나머지를 더해요. 1시간은 60분이에요.",
        work: hour < t + m ? `${clockText(hour)}까지 ${hour - t}분, 거기서 ${t + m - hour}분 더 해서 ${m}분` : `${clockText(t)}부터 ${clockText(t + m)}까지 ${m}분`,
      };
    },
  ],
  master: [
    (r) => {
      const [emoji, name] = pick([["🎂", "생일잔치"], ["🎭", "연극"], ["🏥", "병원 예약"], ["🤝", "친구와 약속"]], r);
      const t = at(r, 15, 20);
      const parts = shuffle([["🚌", "버스 타기", int(r, 4, 9) * 5], ["🚶", "걷기", int(r, 1, 4) * 5], ["🎒", "준비하기", int(r, 2, 6) * 5], ["🎁", "선물 사기", int(r, 2, 5) * 5]] as [string, string, number][], r).slice(0, 3);
      const sum = parts.reduce((a, p) => a + p[2], 0);
      return {
        ask: `${name}에 딱 맞게 도착하려면 몇 시에 시작해야 할까요?`,
        tags: parts.map(([e, n, m]) => ({ emoji: e, name: n, price: `${m}분` })),
        clocks: [{ name: `${emoji} ${name}`, t }],
        want: { kind: "time", t: t - sum, from: t },
        tip: "걸리는 시간을 모두 더한 다음, 약속 시각에서 거꾸로 돌려요.",
        work: `${parts.map((p) => p[2]).join(" + ")} = ${sum}분, ${clockText(t)}에서 ${spanText(sum)} 앞은 ${clockText(t - sum)}`,
      };
    },
  ],
};
function time(t: number, m: number, ask: string, tags: Tag[], clocks: LifeQ["clocks"]): LifeQ {
  const hour = Math.ceil((t + 1) / 60) * 60;
  const work = hour < t + m ? `${clockText(hour)}까지 ${hour - t}분, 남은 ${spanText(t + m - hour)}을 더 가면 ${clockText(t + m)}` : `${clockText(t)}에서 ${spanText(m)} 뒤는 ${clockText(t + m)}`;
  return { ask, tags, clocks, want: { kind: "time", t: t + m, from: t }, tip: "다음 정각까지 몇 분인지 먼저 세고, 남은 만큼 더 가요.", work };
}

const share: Record<LevelId, Make[]> = {
  sprout: [
    (r) => {
      const [n, each] = [int(r, 2, 6), int(r, 6, 19) * 500];
      const [emoji, name] = pick([["🍕", "피자"], ["🍗", "치킨"], ["🎳", "볼링장"], ["🚕", "택시"]], r);
      return { ask: `${n}명이 똑같이 나눠 내면 한 사람은 얼마일까요?`, tags: [{ emoji, name, price: won(n * each) }, { emoji: "👥", name: "사람", price: `${n}명` }], want: num(each, "원"), tip: "모두 낼 돈을 사람 수로 나눠요.", work: `${c(n * each)} ÷ ${n} = ${c(each)}` };
    },
    (r) => {
      const [week, n] = [int(r, 2, 6) * 1000, int(r, 3, 9)];
      const [emoji, name] = pick([["🎮", "게임"], ["🧸", "인형"], ["⚽", "축구공"], ["🎨", "그림 도구"]], r);
      return { ask: `${josaWord(name, "을", "를")} 사려면 몇 주 모아야 할까요?`, tags: [{ emoji, name, price: won(week * n) }, { emoji: "🐷", name: "한 주에 모으는 돈", price: won(week) }], want: num(n, "주"), tip: "사고 싶은 것의 값에 한 주 돈이 몇 번 들어가는지 세요.", work: `${c(week * n)} ÷ ${c(week)} = ${n}` };
    },
  ],
  chef: [
    (r) => {
      const [emoji, dish, what, unit, one] = pick([["🍝", "파스타", "면", "g", 100], ["🥞", "팬케이크", "우유", "mL", 80], ["🍚", "볶음밥", "밥", "g", 200], ["🍲", "된장국", "두부", "g", 60]] as [string, string, string, "g" | "mL", number][], r);
      const from = pick([2, 4], r);
      const to = pick([3, 5, 6, 7], r);
      return { ask: `${to}인분을 만들려면 ${josaWord(what, "은", "는")} 얼마나 필요할까요?`, tags: [{ emoji, name: `${dish} ${from}인분`, price: `${what} ${one * from}${unit}` }], want: num(one * to, unit), tip: "1인분에 얼마나 드는지 먼저 구해요.", work: `1인분은 ${one * from} ÷ ${from} = ${one}${unit}, ${one} × ${to} = ${c(one * to)}` };
    },
    (r) => {
      const [emoji, name, speed] = pick([["🚗", "자동차", 80], ["🚄", "기차", 200], ["🚴", "자전거", 16], ["🚶", "걷기", 4], ["🚌", "버스", 60]] as [string, string, number][], r);
      const min = pick([90, 120, 150, 180], r);
      return { ask: `${spanText(min)} 동안 가면 몇 km를 갈까요?`, tags: [{ emoji, name, note: "한 시간에", price: `${speed}km` }], want: num((speed * min) / 60, "km"), tip: "30분은 한 시간의 절반이에요. 한 시간 거리의 절반만 가요.", work: min % 60 ? `${speed} × ${Math.floor(min / 60)} = ${speed * Math.floor(min / 60)}, 30분에 ${speed / 2}를 더해 ${(speed * min) / 60}` : `${speed} × ${min / 60} = ${(speed * min) / 60}` };
    },
  ],
  master: [
    (r) => {
      const [w, h, box] = [int(r, 3, 7), int(r, 3, 6), pick([4, 5, 8], r)];
      const n = Math.ceil((w * h) / box);
      return { ask: "바닥에 빈틈없이 깔려면 적어도 몇 상자를 사야 할까요?", tags: [{ emoji: "🏠", name: "방 바닥", price: `${w}m × ${h}m` }, { emoji: "📦", name: "바닥재 한 상자", price: `${box}㎡` }], want: num(n, "상자"), tip: "방 넓이는 가로 × 세로예요. 조금이라도 모자라면 한 상자를 더 사야 해요.", work: `넓이는 ${w} × ${h} = ${w * h}㎡, ${box}㎡씩 ${n}상자면 ${box * n}㎡라 모자라지 않아요` };
    },
    (r) => {
      const [p, rate] = [int(r, 1, 9) * 100000, int(r, 2, 5)];
      return { ask: "1년 뒤에 받는 이자는 얼마일까요?", tags: [{ emoji: "🏦", name: "맡긴 돈", price: won(p) }, { emoji: "📈", name: "1년 이자", price: `${rate}%` }], want: num((p * rate) / 100, "원"), tip: "1%는 100으로 나눈 값이에요. 그것을 이자율만큼 곱해요. 세금은 빼고 생각해요.", work: `1%는 ${c(p / 100)}원, ${c(p / 100)} × ${rate} = ${c((p * rate) / 100)}` };
    },
    (r) => {
      const mean = int(r, 5, 9) * 1000;
      const [a, b] = [int(r, 1, 8) * 100, int(r, 1, 8) * 100];
      const days = shuffle([mean + a, mean - a + b, mean - b], r);
      return { ask: "사흘 동안 하루 평균 몇 걸음 걸었을까요?", tags: days.map((n, i) => ({ emoji: "👣", name: ["월요일", "화요일", "수요일"][i], price: `${c(n)}걸음` })), want: num(mean, "걸음"), tip: "모두 더한 다음 날수로 나눠요.", work: `${days.map(c).join(" + ")} = ${c(mean * 3)}, ${c(mean * 3)} ÷ 3 = ${c(mean)}` };
    },
  ],
};

const KINDS: Record<LifeGame, Record<LevelId, Make[]>> = { deal, clock, share };

/** Word with the particle that fits its last letter. */
function josaWord(word: string, closed: string, open: string) {
  return word + ((word.charCodeAt(word.length - 1) - 0xac00) % 28 ? closed : open);
}

/** Five questions, taking turns between the kinds of a level. */
export function lifeRound(game: LifeGame, level: LevelId, rnd: Rnd): LifeQ[] {
  const kinds = shuffle(KINDS[game][level], rnd);
  return round((i) => kinds[i % kinds.length](rnd));
}

/** `answer` is the number typed, the minutes on the clock, or the option picked. */
export function checkLife(q: LifeQ, answer: number, tries = 0): Verdict {
  const { want } = q;
  const right = want.kind === "number" ? want.n : want.kind === "time" ? want.t : want.right;
  if (answer === right) {
    const end = want.kind === "number" ? ` 답은 ${c(want.n)}${want.unit}${IS[want.unit]}.` : "";
    // "3시" ends open and "20분" closed
    const is = want.kind === "time" ? (q.work.endsWith("시") ? "예요" : "이에요") : "";
    return { ok: true, say: `맞아요! ${q.work}${is}.${end}` };
  }
  if (tries) return { ok: false, say: `이렇게 풀어요. ${q.work}.` };
  const side = want.kind === "number" ? (answer < right ? "답은 더 커요. " : "답은 더 작아요. ") : want.kind === "time" ? (answer < right ? "그보다 늦은 시각이에요. " : "그보다 이른 시각이에요. ") : "";
  return { ok: false, say: `${side}${q.tip}` };
}
