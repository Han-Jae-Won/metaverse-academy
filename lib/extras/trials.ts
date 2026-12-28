import { COUNTRIES, minutesAhead, type Country } from "../countries";
import { shuffle } from "../cookRecipes";

type Rnd = () => number;
const int = (rnd: Rnd, a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));

/* ---------- world clock ---------- */

export type ClockQ = { city: string; country: string; seoul: number; gap: number; kind: "time" | "call"; options: string[]; why: string };
/** "오후 3시", and which day it is there compared with Seoul. */
export function sayHour(minutes: number): string {
  const day = Math.floor(minutes / 1440);
  const m = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const part = h < 6 ? "새벽" : h < 12 ? "오전" : h < 18 ? "오후" : h < 21 ? "저녁" : "밤";
  return `${day < 0 ? "어제 " : day > 0 ? "내일 " : ""}${h === 12 ? "낮" : part} ${h === 0 ? 0 : h % 12 || 12}시${m % 60 ? ` ${m % 60}분` : ""}`;
}
const isNow = (time: string) => time + (time.endsWith("분") ? "이에요" : "예요");
export const sayGap = (gap: number) => {
  const [h, m] = [Math.floor(Math.abs(gap) / 60), Math.abs(gap) % 60];
  return `서울보다 ${[h && `${h}시간`, m && `${m}분`].filter(Boolean).join(" ")} ${gap < 0 ? "느려요" : "빨라요"}`;
};
export function clockQ(c: Country, seoulHour: number, kind: ClockQ["kind"], now = new Date(), rnd: Rnd = Math.random): ClockQ {
  const gap = minutesAhead(c.tz, now);
  const seoul = seoulHour * 60;
  const there = seoul + gap;
  const answer = sayHour(there);
  const base = { city: c.capital, country: c.name, seoul, gap, kind };
  if (kind === "call") {
    const h = (((there % 1440) + 1440) % 1440) / 60;
    const awake = h >= 8 && h < 21;
    return { ...base, options: awake ? ["지금 전화해도 괜찮아요", "자고 있을 시각이니 나중에 해요"] : ["자고 있을 시각이니 나중에 해요", "지금 전화해도 괜찮아요"], why: `그곳은 ${isNow(answer)}. ${awake ? "깨어 있을 시각이에요." : "전화하기에는 너무 이르거나 늦어요."}` };
  }
  // the usual slips: adding instead of taking away, or one hour out
  const wrong = [seoul - gap, there + 60, there - 60, there + 120].map(sayHour).filter((s, i, all) => s !== answer && all.indexOf(s) === i);
  return { ...base, options: [answer, ...shuffle(wrong, rnd).slice(0, 3)], why: `${sayHour(seoul)}에서 ${sayGap(gap).replace("서울보다 ", "").replace(" 느려요", "을 빼면").replace(" 빨라요", "을 더하면")} ${isNow(answer)}.` };
}
export function clockRound(n: number, now = new Date(), rnd: Rnd = Math.random): ClockQ[] {
  const away = shuffle(COUNTRIES.filter((c) => Math.abs(minutesAhead(c.tz, now)) >= 60), rnd).slice(0, n);
  return away.map((c, i) => clockQ(c, int(rnd, 8, 22), i % 3 === 2 ? "call" : "time", now, rnd));
}

/* ---------- charts that mislead ---------- */

export type Bars = { labels: string[]; values: number[]; unit: string; from?: number; to: number; line?: boolean };
export type Trick = { id: string; title: string; bars: Bars; options: string[]; why: string; fair?: Bars; fairNote?: string };
export const TRICKS: Trick[] = [
  { id: "cut", title: "우리 우유가 훨씬 인기예요!", bars: { labels: ["우리 우유", "다른 우유"], values: [52, 50], unit: "명", from: 48, to: 53 }, options: ["세로줄이 0이 아니라 48에서 시작해 차이가 커 보여요", "막대가 두 개뿐이라 틀린 그래프예요", "속임수가 없어요. 정말 큰 차이예요"], why: "실제로는 52명과 50명, 두 명 차이예요. 막대그래프는 0에서 시작해야 길이를 견줄 수 있어요.", fair: { labels: ["우리 우유", "다른 우유"], values: [52, 50], unit: "명", to: 60 }, fairNote: "0에서 시작한 그래프" },
  { id: "short", title: "용돈 기입장: 저금이 줄고 있어요", bars: { labels: ["10월", "11월", "12월"], values: [34, 32, 30], unit: "천 원", to: 40, line: true }, options: ["짧은 기간만 잘라 보여 줘서 전체 흐름을 알 수 없어요", "세로줄이 0에서 시작하지 않아요", "꺾은선은 돈을 나타낼 수 없어요"], why: "한 해를 다 보면 크게 늘어난 뒤 조금 줄었을 뿐이에요. 언제부터 언제까지인지 꼭 확인해요.", fair: { labels: ["2월", "4월", "6월", "8월", "10월", "11월", "12월"], values: [8, 14, 21, 29, 34, 32, 30], unit: "천 원", to: 40, line: true }, fairNote: "한 해를 모두 넣은 그래프" },
  { id: "honest", title: "우리 반이 좋아하는 계절", bars: { labels: ["봄", "여름", "가을", "겨울"], values: [9, 5, 8, 4], unit: "명", to: 10 }, options: ["속임수가 없어요. 0에서 시작하고 숫자와 단위도 있어요", "가장 긴 막대가 있어서 속이는 그래프예요", "네 계절을 모두 넣어서 잘못됐어요"], why: "0에서 시작하고, 모든 항목과 단위가 적혀 있어요. 의심만 하지 말고 확인해서 믿는 것도 중요해요." },
  { id: "total", title: "구독자가 쉬지 않고 늘어요! (지금까지 모두 더한 수)", bars: { labels: ["1월", "2월", "3월", "4월", "5월"], values: [40, 70, 85, 90, 92], unit: "명", to: 100, line: true }, options: ["모두 더한 수는 줄지 않으니 새로 온 사람이 줄어든 것을 숨겨요", "세로줄의 끝이 100이라서 틀렸어요", "속임수가 없어요. 인기가 점점 빨리 늘고 있어요"], why: "달마다 새로 온 사람은 40, 30, 15, 5, 2명으로 줄고 있어요.", fair: { labels: ["1월", "2월", "3월", "4월", "5월"], values: [40, 30, 15, 5, 2], unit: "명", to: 50 }, fairNote: "달마다 새로 온 사람 수" },
  { id: "gap", title: "해마다 똑같이 늘어난 나무", bars: { labels: ["2000년", "2010년", "2020년", "2021년"], values: [10, 20, 30, 40], unit: "그루", to: 45 }, options: ["해의 간격이 다른데 막대를 똑같이 늘어놓았어요", "나무는 그래프로 그릴 수 없어요", "세로줄이 0에서 시작하지 않아요"], why: "앞의 막대들은 10년 차이인데 마지막은 1년 차이예요. 10그루가 느는 데 10년 걸리다가 1년 만에 늘었으니 큰 변화인데, 그래프로는 알 수 없어요." },
  { id: "few", title: "이 연필을 쓰면 시험을 잘 봐요! (두 명에게 물음)", bars: { labels: ["이 연필", "다른 연필"], values: [95, 70], unit: "점", to: 100 }, options: ["물어본 사람이 너무 적어 우연일 수 있어요", "세로줄이 0에서 시작하지 않아요", "속임수가 없어요. 연필을 바꾸면 돼요"], why: "한 사람씩만 물었으니 원래 공부를 잘하던 사람일 수도 있어요. 몇 명에게 물었는지 확인해요." },
  { id: "both", title: "아이스크림이 많이 팔리면 물놀이 사고가 늘어요", bars: { labels: ["3월", "5월", "7월", "9월"], values: [10, 25, 60, 30], unit: "건", to: 70, line: true }, options: ["더운 날씨라는 다른 까닭이 둘 다 늘게 했을 수 있어요", "아이스크림을 팔지 않으면 사고가 사라져요", "세로줄이 0에서 시작하지 않아요"], why: "함께 늘었다고 해서 하나가 다른 하나의 까닭은 아니에요. 여름이 둘 다 늘게 했어요." },
  { id: "honest2", title: "일주일 동안 읽은 쪽수", bars: { labels: ["월", "화", "수", "목", "금"], values: [12, 20, 0, 15, 18], unit: "쪽", to: 25 }, options: ["속임수가 없어요. 못 읽은 날도 0으로 보여 줬어요", "수요일을 숨겼어요", "막대의 길이가 서로 달라서 틀렸어요"], why: "좋지 않은 결과까지 빼지 않고 보여 준 정직한 그래프예요." },
];

/* ---------- how a trend spreads ---------- */

export const PEOPLE = 100;
export const DAYS = 20;
export type Spread = { tell: number; chance: number; start: number };
export type SpreadDay = { fresh: number; known: number };
/** Each day those who heard it yesterday tell `tell` others, and `chance`% of the people who had not heard it join in. */
export function runSpread({ tell, chance, start }: Spread): SpreadDay[] {
  let known = start;
  let fresh = start;
  const out: SpreadDay[] = [{ fresh, known }];
  for (let d = 1; d <= DAYS; d++) {
    fresh = Math.min(PEOPLE - known, fresh * tell * (chance / 100) * ((PEOPLE - known) / PEOPLE));
    known += fresh;
    out.push({ fresh, known });
  }
  return out;
}
export const total = (s: Spread) => Math.round(runSpread(s).at(-1)!.known);
/** New followers each follower brings on the first day. Above one, it grows by itself. */
export const pull = (s: Spread) => (s.tell * s.chance) / 100;
export type SpreadTask = { ask: string; from: Spread; fixed: (keyof Spread)[]; ok: (s: Spread) => boolean; why: string };
export const SPREAD_TASKS: SpreadTask[] = [
  { ask: "알려 주는 사람 수만 바꿔서 절반(50명)이 넘게 알게 해 보세요.", from: { tell: 2, chance: 40, start: 1 }, fixed: ["chance", "start"], ok: (s) => total(s) > 50, why: "한 사람이 평균 한 명보다 많이 데려오면 눈덩이처럼 불어나요." },
  { ask: "이번에는 따라 할 가능성만 낮춰서 20명이 넘지 않게 막아 보세요. 0%로는 할 수 없어요.", from: { tell: 4, chance: 60, start: 2 }, fixed: ["tell", "start"], ok: (s) => s.chance > 0 && total(s) <= 20, why: "한 사람이 데려오는 사람이 평균 한 명보다 적어지면 저절로 사그라들어요. 헛소문을 막는 방법도 같아요. 퍼뜨리기 전에 한 번 더 확인하면 돼요." },
  { ask: "처음 시작하는 사람 수만 늘려 보세요. 30명이 넘게 알게 할 수 있을까요?", from: { tell: 3, chance: 30, start: 1 }, fixed: ["tell", "chance"], ok: (s) => total(s) > 30, why: "저절로 커지지 못하는 유행도 처음에 많은 사람에게 알리면 꽤 퍼져요. 그래서 광고를 해요." },
  { ask: "80명이 넘게 알게 하되, 알려 주는 사람 수를 되도록 적게 해 보세요. 3명까지만 쓸 수 있어요.", from: { tell: 5, chance: 30, start: 3 }, fixed: ["start"], ok: (s) => s.tell <= 3 && total(s) > 80, why: "적은 사람에게 말해도 정말 마음에 들면 널리 퍼져요. 많이 말하는 것보다 좋은 내용이 힘이 세요." },
];

/* ---------- a balanced plate ---------- */

export type Group = "grain" | "protein" | "veg" | "fruit" | "milk";
export const GROUP_NAMES: Record<Group, string> = { grain: "곡류", protein: "고기·생선·달걀·콩", veg: "채소", fruit: "과일", milk: "우유·유제품" };
export type Dish = { id: string; emoji: string; name: string; group: Group; tags: string[] };
const dish = (id: string, emoji: string, name: string, group: Group, ...tags: string[]): Dish => ({ id, emoji, name, group, tags });
export const DISHES: Dish[] = [
  dish("rice", "🍚", "잡곡밥", "grain"),
  dish("bread", "🍞", "통밀빵", "grain", "밀"),
  dish("noodle", "🍜", "국수", "grain", "밀"),
  dish("sweet", "🍠", "군고구마", "grain"),
  dish("fish", "🐟", "고등어구이", "protein", "고기", "생선"),
  dish("egg", "🍳", "달걀말이", "protein", "달걀"),
  dish("tofu", "🧊", "두부구이", "protein", "콩"),
  dish("meat", "🍖", "불고기", "protein", "고기"),
  dish("spinach", "🥬", "시금치나물", "veg"),
  dish("salad", "🥗", "오이 당근 샐러드", "veg", "아삭"),
  dish("kimchi", "🌶️", "배추김치", "veg", "매움", "아삭"),
  dish("apple", "🍎", "사과", "fruit", "아삭"),
  dish("banana", "🍌", "바나나", "fruit"),
  dish("milk", "🥛", "우유", "milk", "우유"),
  dish("yogurt", "🥣", "요구르트", "milk", "우유"),
  dish("soymilk", "🧃", "칼슘을 더한 두유", "milk", "콩"),
];
export type Guest = { emoji: string; name: string; ask: string; no: string[]; why: string };
export const GUESTS: Guest[] = [
  { emoji: "👧", name: "하린", ask: "골고루 먹고 싶어요. 매운 것은 못 먹어요.", no: ["매움"], why: "다섯 무리를 하나씩 담으면 한 끼에 여러 영양소를 골고루 먹을 수 있어요." },
  { emoji: "👦", name: "도윤", ask: "우유를 마시면 배가 아파요. 대신할 것이 있을까요?", no: ["우유"], why: "칼슘을 더한 두유처럼 대신할 음식을 찾으면 돼요." },
  { emoji: "🧑", name: "Emma", ask: "고기와 생선을 먹지 않아요.", no: ["고기", "생선"], why: "달걀과 두부에도 단백질이 많아요." },
  { emoji: "👵", name: "옆집 할머니", ask: "이가 약해서 아삭하고 딱딱한 것은 힘들어요.", no: ["아삭"], why: "나물과 바나나처럼 부드러운 음식으로도 골고루 차릴 수 있어요." },
  { emoji: "🧒", name: "시우", ask: "밀가루와 달걀에 알레르기가 있어요.", no: ["밀", "달걀"], why: "알레르기가 있으면 아주 적은 양도 피해야 해요. 포장지의 알레르기 표시를 꼭 읽어요." },
];
export function checkPlate(g: Guest, plate: Dish[]): string | null {
  const bad = plate.find((d) => d.tags.some((t) => g.no.includes(t)));
  if (bad) return `${bad.name}: 손님의 부탁과 맞지 않아요. 다른 음식으로 바꿔 볼까요?`;
  const missing = (Object.keys(GROUP_NAMES) as Group[]).filter((k) => !plate.some((d) => d.group === k));
  return missing.length ? `빠진 무리가 있어요: ${missing.map((k) => GROUP_NAMES[k]).join(", ")}` : null;
}

/* ---------- measuring ---------- */

export const TOOLS = [
  { id: "cup", name: "컵", en: "cup", ml: 200, emoji: "🥛" },
  { id: "table", name: "큰술", en: "tablespoon", ml: 15, emoji: "🥄" },
  { id: "tea", name: "작은술", en: "teaspoon", ml: 5, emoji: "🥄" },
] as const;
export const MEASURES: [what: string, ml: number][] = [["간장", 20], ["식초", 35], ["물", 215], ["우유", 230], ["참기름", 10], ["육수", 400], ["올리브기름", 40], ["레몬즙", 25], ["물", 445], ["설탕물", 50]];
/** Fewest scoops for an amount. */
export const fewest = (ml: number) => Math.floor(ml / 200) + Math.floor((ml % 200) / 15) + ((ml % 200) % 15) / 5;

/* ---------- where to draw the line ---------- */

export type Case = { score: number; bad: boolean };
export type SieveTask = { title: string; ask: string; bad: string; good: string; cases: Case[]; rule: "keepGood" | "catchBad" | "fewest"; why: string };
const cases = (good: number[], bad: number[]): Case[] => [...good.map((score) => ({ score, bad: false })), ...bad.map((score) => ({ score, bad: true }))];
export const SIEVE_TASKS: SieveTask[] = [
  { title: "광고 편지 거르기", ask: "친구의 편지는 한 통도 버리면 안 돼요. 그 안에서 광고를 가장 많이 막아 주세요.", bad: "광고", good: "친구 편지", cases: cases([5, 12, 18, 27, 33, 46, 58], [39, 52, 64, 71, 83, 92, 97]), rule: "keepGood", why: "소중한 편지를 잃으면 안 될 때는 선을 높게 잡아요. 대신 광고 몇 통은 들어와요." },
  { title: "아픈 곳 찾아내기", ask: "병이 있는 사람을 한 명도 놓치면 안 돼요. 그 안에서 괜한 재검사를 가장 적게 해 주세요.", bad: "병이 있음", good: "건강함", cases: cases([4, 11, 19, 25, 38, 44, 55, 61], [31, 48, 66, 74, 88, 95]), rule: "catchBad", why: "놓치면 큰일 나는 일은 선을 낮게 잡고, 걸린 사람을 의사가 다시 살펴봐요." },
  { title: "불량 과자 고르기", ask: "잘못 고른 개수를 가장 적게 만들어 주세요. 두 가지 실수를 모두 세요.", bad: "불량", good: "정상", cases: cases([8, 15, 22, 29, 36, 41, 57], [45, 53, 62, 69, 77, 85, 94]), rule: "fewest", why: "어느 쪽에 선을 그어도 실수가 남을 때가 있어요. AI의 답이 늘 맞지는 않는 까닭이에요." },
  { title: "나쁜 말 가리기", ask: "멀쩡한 말은 하나도 가리면 안 돼요. 그 안에서 나쁜 말을 가장 많이 가려 주세요.", bad: "나쁜 말", good: "멀쩡한 말", cases: cases([3, 14, 21, 34, 47, 63, 72], [51, 59, 68, 79, 86, 91, 99]), rule: "keepGood", why: "멀쩡한 말도 점수가 높게 나올 수 있어요. 그래서 사람이 다시 볼 수 있게 신고와 이의 신청이 필요해요." },
];
/** Everything at or above the line is stopped. */
export const judgeLine = (cs: Case[], line: number) => ({
  lost: cs.filter((c) => !c.bad && c.score >= line).length,
  missed: cs.filter((c) => c.bad && c.score < line).length,
});
export const LINES = Array.from({ length: 21 }, (_, i) => i * 5);
const cost = (t: SieveTask, line: number) => {
  const { lost, missed } = judgeLine(t.cases, line);
  return t.rule === "keepGood" ? lost * 100 + missed : t.rule === "catchBad" ? missed * 100 + lost : lost + missed;
};
export const bestCost = (t: SieveTask) => Math.min(...LINES.map((l) => cost(t, l)));
export const lineRight = (t: SieveTask, line: number) => cost(t, line) === bestCost(t);

/* ---------- haggling ---------- */

/** `floor` is the lowest price the seller takes; it is never shown. All in won. */
export type Deal = { emoji: string; thing: string; seller: string; line: string; tag: number; floor: number };
export const DEALS: Omit<Deal, "floor">[] = [
  { emoji: "🧸", thing: "곰 인형", seller: "이사 가는 언니", line: "오늘 다 팔고 가야 해요. 짐을 줄여야 하거든요.", tag: 8000 },
  { emoji: "🚲", thing: "어린이 자전거", seller: "꼼꼼한 아저씨", line: "얼마 전에 바퀴를 새로 갈았어요. 많이 깎기는 어려워요.", tag: 40000 },
  { emoji: "📚", thing: "만화책 한 묶음", seller: "느긋한 형", line: "한참 앉아 있었는데 아무도 안 물어보네요.", tag: 12000 },
  { emoji: "🎸", thing: "연습용 기타", seller: "음악 선생님", line: "아까 두 사람이나 보고 갔어요. 금방 팔릴 것 같아요.", tag: 50000 },
  { emoji: "🏮", thing: "캠핑 등불", seller: "캠핑 좋아하는 할아버지", line: "새것과 다름없지만, 잘 써 줄 사람이면 조금 깎아 줄게요.", tag: 20000 },
];
/** How far down each seller goes: eager sellers more, those with other buyers less. */
const DOWN: [number, number][] = [[0.55, 0.65], [0.85, 0.92], [0.6, 0.7], [0.88, 0.95], [0.75, 0.82]];
export const PATIENCE = 3;
const round500 = (n: number) => Math.round(n / 500) * 500;
export const dealRound = (n: number, rnd: Rnd = Math.random): Deal[] =>
  shuffle(DEALS.map((d, i) => ({ ...d, floor: round500(d.tag * (DOWN[i][0] + rnd() * (DOWN[i][1] - DOWN[i][0]))) })), rnd).slice(0, n);
export type Reply = { kind: "deal" | "counter" | "hurt"; say: string };
export function haggle(d: Deal, offer: number): Reply {
  if (offer >= d.floor) return { kind: "deal", say: "좋아요, 그 값에 드릴게요!" };
  if (offer < d.floor * 0.75) return { kind: "hurt", say: "그건 너무하네요. 그 값에는 어림없어요." };
  return { kind: "counter", say: offer >= d.floor * 0.92 ? "아, 거의 다 왔어요. 조금만 더 써 주세요." : "음, 그 값에는 어렵겠어요. 조금 더 생각해 줘요." };
}
/** 0 is a fine bargain. Paying far more than needed, or leaving with nothing, counts as misses. */
export const dealMisses = (d: Deal, paid: number | null) => (paid === null ? 3 : paid >= d.tag ? 2 : paid <= d.floor * 1.1 ? 0 : 1);

/* ---------- town budget ---------- */

export type Plan = { emoji: string; name: string; cost: number; people: number; urgent?: boolean };
export type Year = { news: string; budget: number; plans: Plan[]; why: string };
export const YEARS: Year[] = [
  { news: "학교 지붕에서 비가 새요.", budget: 10, why: "급한 안전부터 챙기고, 남은 돈으로 같은 값에 더 많은 사람을 돕는 일을 골랐어요.", plans: [
    { emoji: "🏫", name: "학교 지붕 고치기", cost: 4, people: 300, urgent: true },
    { emoji: "🚌", name: "마을버스 늘리기", cost: 3, people: 500 },
    { emoji: "🌳", name: "작은 공원 만들기", cost: 3, people: 400 },
    { emoji: "⛲", name: "시청 앞 큰 분수", cost: 6, people: 600 },
    { emoji: "🎆", name: "불꽃 축제", cost: 5, people: 450 },
  ] },
  { news: "큰비로 다리에 금이 갔어요.", budget: 12, why: "다리는 미루면 사람이 다칠 수 있어요. 나머지는 묶어서 견줘 봐야 가장 좋은 짝을 찾을 수 있어요.", plans: [
    { emoji: "🌉", name: "다리 고치기", cost: 5, people: 400, urgent: true },
    { emoji: "📚", name: "도서관 밤에도 열기", cost: 2, people: 250 },
    { emoji: "👵", name: "어르신 도시락 배달", cost: 3, people: 350 },
    { emoji: "🏟️", name: "야구장 넓히기", cost: 7, people: 700 },
    { emoji: "🚲", name: "자전거 길", cost: 4, people: 420 },
    { emoji: "💡", name: "골목 가로등", cost: 2, people: 300 },
  ] },
  { news: "독감이 돌아 보건소가 붐벼요.", budget: 11, why: "남은 예산을 모두 쓰는 것이 늘 가장 좋은 답은 아니지만, 이번에는 딱 맞게 나눌 수 있었어요.", plans: [
    { emoji: "🏥", name: "보건소 의사와 약 늘리기", cost: 4, people: 600, urgent: true },
    { emoji: "🧒", name: "방과 후 돌봄 교실", cost: 3, people: 280 },
    { emoji: "🎨", name: "벽화 거리", cost: 2, people: 150 },
    { emoji: "🚰", name: "낡은 수도관 바꾸기", cost: 4, people: 550 },
    { emoji: "🗿", name: "마을 이름 큰 조각상", cost: 5, people: 200 },
  ] },
];
export const costOf = (ps: Plan[]) => ps.reduce((n, p) => n + p.cost, 0);
export const helped = (ps: Plan[]) => ps.reduce((n, p) => n + p.people, 0);
/** The most people a budget can help with every urgent plan in it. */
export function bestPlans(y: Year): Plan[] {
  let best: Plan[] = [];
  for (let bits = 0; bits < 2 ** y.plans.length; bits++) {
    const ps = y.plans.filter((_, i) => bits & (1 << i));
    if (costOf(ps) <= y.budget && y.plans.every((p) => !p.urgent || ps.includes(p)) && helped(ps) > helped(best)) best = ps;
  }
  return best;
}
export function judgePlans(y: Year, ps: Plan[]): string | null {
  const over = costOf(ps) - y.budget;
  if (over > 0) return `예산을 ${over}억 원 넘었어요. 무엇을 다음 해로 미룰까요?`;
  const late = y.plans.find((p) => p.urgent && !ps.includes(p));
  if (late) return `${late.name}: 급한 일이에요. 먼저 넣어 주세요.`;
  const more = helped(bestPlans(y)) - helped(ps);
  return more > 0 ? `좋은 계획이에요. 그런데 같은 예산으로 ${more}명을 더 도울 방법이 있어요.` : null;
}
