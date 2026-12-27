/**
 * The math hall's games: how questions are made, checked and explained. The everyday ones are in mathLife.ts.
 * No React and no stores here, so `npm test` can check every kind of question.
 */
import { ROUND, byNumber, int, josa, pick, round, shuffle, type LevelId, type Rnd, type Verdict } from "./mathKit";
import { change, grow, judge } from "./mathHigh";
import { lifeRound, type LifeQ } from "./mathLife";
import { data, measure, plan } from "./mathMiddle";
import { realRound, type RealLevels, type RealQ } from "./mathReal";

export type { LevelId, Verdict };
export type MathRoom = "life" | "middle" | "high" | "number" | "shape" | "think";
type RealId = "plan" | "measure" | "data" | "grow" | "change" | "judge";
export type GameId = "deal" | "clock" | "share" | RealId | "make" | "scale" | "mirror" | "blocks" | "pattern" | "chance";

export const LEVELS: { id: LevelId; name: string }[] = [
  { id: "sprout", name: "새싹" },
  { id: "chef", name: "솜씨" },
  { id: "master", name: "달인" },
];

export const ROOMS: Record<MathRoom, { name: string; line: string }> = {
  life: { name: "생활 수학 장터", line: "장보기, 약속 시간, 나눠 내기처럼 날마다 만나는 수학이에요. 시간 제한은 없어요." },
  middle: { name: "생활 수학 장터 · 중등", line: "중학교에서 배우는 수학으로 요금제, 높이, 자료를 다뤄요. 단계는 학년이에요. 시간 제한은 없어요." },
  high: { name: "생활 수학 장터 · 고등", line: "고등학교에서 배우는 수학으로 매출, 지진, 검사 결과를 읽어요. 단계마다 단원이 달라요. 시간 제한은 없어요." },
  number: { name: "수 놀이 교실", line: "카드로 수를 만들고, 저울로 모르는 수를 찾아요. 시간 제한은 없어요." },
  shape: { name: "도형 놀이 교실", line: "거울에 비친 그림을 그리고, 쌓기나무를 이리저리 살펴봐요. 시간 제한은 없어요." },
  think: { name: "규칙과 확률 연구실", line: "숨은 규칙을 찾고, 직접 300번 실험해 확률을 알아봐요. 시간 제한은 없어요." },
};

export type GameInfo = {
  id: GameId;
  room: MathRoom;
  name: string;
  line: string;
  /** What each level asks for. */
  levels: Record<LevelId, string>;
  /** Names for the levels where they are school years or topics. */
  names?: Record<LevelId, string>;
  /** What to take home, shown after a round. */
  learned: string;
  word: { en: string; ko: string };
  say: { en: string; ko: string };
};

const YEARS = { sprout: "중학교 1학년", chef: "중학교 2학년", master: "중학교 3학년" };

export const GAMES: GameInfo[] = [
  {
    id: "deal",
    room: "life",
    name: "알뜰 장보기",
    line: "가격표를 보고 얼마인지, 어느 쪽이 싼지 알아봐요",
    levels: { sprout: "값 더하기와 거스름돈", chef: "몇 퍼센트 할인", master: "어느 쪽이 더 쌀까" },
    learned: "양이 다르면 같은 양의 값으로 바꿔 비교해요. 마트 가격표 구석에 작게 적힌 100g당, 100mL당 값이 바로 그거예요.",
    word: { en: "discount", ko: "할인" },
    say: { en: "It is twenty percent off.", ko: "20퍼센트 할인이에요." },
  },
  {
    id: "clock",
    room: "life",
    name: "약속 시간",
    line: "시곗바늘을 움직여 도착 시각과 출발 시각을 맞혀요",
    levels: { sprout: "몇 분 뒤", chef: "몇 시간 몇 분", master: "거꾸로 세어 출발하기" },
    learned: "먼저 딱 떨어지는 시까지 가고 남은 만큼 더 가면 쉬워요. 약속에 늦지 않으려면 약속 시각에서 거꾸로 빼요.",
    word: { en: "on time", ko: "제시간에" },
    say: { en: "What time should we leave?", ko: "우리는 몇 시에 떠나야 하나요?" },
  },
  {
    id: "share",
    room: "life",
    name: "생활 해결사",
    line: "나눠 내기, 요리 양, 거리, 용돈 문제를 풀어요",
    levels: { sprout: "나눠 내기와 용돈", chef: "요리 양과 이동 거리", master: "바닥 깔기, 이자, 평균" },
    learned: "하나의 양을 먼저 구하면 몇 개든 금방 구해요. 한 사람 몫, 1인분, 한 시간에 가는 거리처럼요.",
    word: { en: "share", ko: "나누다" },
    say: { en: "Let's split the bill.", ko: "나눠서 내요." },
  },
  {
    id: "plan",
    room: "middle",
    name: "요금제 연구소",
    line: "요금, 단체권, 울타리에 숨은 식을 세워요",
    names: YEARS,
    levels: { sprout: "일차방정식과 반비례", chef: "일차함수, 부등식, 연립방정식", master: "이차방정식과 이차함수" },
    learned: "모르는 것을 x라고 두고 말을 식으로 옮기면 풀 길이 보여요. 요금제를 고를 때는 두 값이 같아지는 곳부터 찾아보세요.",
    word: { en: "equation", ko: "방정식" },
    say: { en: "Which plan is cheaper for me?", ko: "나에게는 어느 요금제가 더 싼가요?" },
  },
  {
    id: "measure",
    room: "middle",
    name: "거리와 높이 재기",
    line: "자가 닿지 않는 길이와 넓이를 구해요",
    names: YEARS,
    levels: { sprout: "부채꼴과 원기둥", chef: "닮음과 피타고라스 정리", master: "삼각비" },
    learned: "직접 잴 수 없는 높이도 닮은 삼각형이나 각도만 있으면 구할 수 있어요. 지도, 건축, 내비게이션이 모두 이렇게 재요.",
    word: { en: "height", ko: "높이" },
    say: { en: "How tall is that building?", ko: "저 건물은 높이가 얼마나 되나요?" },
  },
  {
    id: "data",
    room: "middle",
    name: "자료 탐정",
    line: "용돈, 날씨, 버스 시간 자료를 바르게 읽어요",
    names: YEARS,
    levels: { sprout: "중앙값, 최빈값, 상대도수", chef: "경우의 수와 확률", master: "상자그림과 표준편차" },
    learned: "평균 하나만 보면 속기 쉬워요. 가운데 값, 흩어진 정도, 전체 가운데 얼마인지를 함께 보세요.",
    word: { en: "average", ko: "평균" },
    say: { en: "The average does not tell the whole story.", ko: "평균이 모든 것을 말해 주지는 않아요." },
  },
  {
    id: "grow",
    room: "high",
    name: "함수로 보는 세상",
    line: "매출, 소리와 지진, 대관람차를 그래프로 읽어요",
    names: { sprout: "이차·유리함수", chef: "지수·로그", master: "삼각함수" },
    levels: { sprout: "매출과 공의 높이", chef: "두 배, 절반, 데시벨", master: "대관람차와 밀물 썰물" },
    learned: "세상의 변화에는 모양이 있어요. 꼭대기가 있으면 이차함수, 몇 배씩 커지면 지수함수, 되풀이되면 삼각함수를 떠올려 보세요.",
    word: { en: "function", ko: "함수" },
    say: { en: "It doubles every two hours.", ko: "두 시간마다 두 배가 돼요." },
  },
  {
    id: "change",
    room: "high",
    name: "쌓이고 변하는 것",
    line: "늘어나는 좌석, 순간 속도, 지나온 거리를 구해요",
    names: { sprout: "수열", chef: "미분", master: "적분" },
    levels: { sprout: "좌석, 성장, 소문", chef: "가장 큰 상자와 순간 속도", master: "속도로 거리 구하기" },
    learned: "미분은 지금 얼마나 빨리 변하는지, 적분은 그 변화가 쌓여 얼마가 되었는지를 알려 줘요. 둘은 서로 거꾸로예요.",
    word: { en: "speed", ko: "속도" },
    say: { en: "How fast is it going right now?", ko: "지금 얼마나 빨리 가고 있나요?" },
  },
  {
    id: "judge",
    room: "high",
    name: "확률로 판단하기",
    line: "검사 결과, 뽑기, 여론 조사를 따져 봐요",
    names: { sprout: "순열과 조합", chef: "조건부확률과 기댓값", master: "정규분포와 표본" },
    levels: { sprout: "경기 수와 고르는 방법", chef: "양성이면 정말 병일까", master: "점수의 위치와 조사 오차" },
    learned: "확률을 들으면 무엇 가운데의 확률인지 먼저 물어보세요. 전체가 바뀌면 같은 숫자도 뜻이 달라져요.",
    word: { en: "chance", ko: "가능성" },
    say: { en: "What are the chances?", ko: "가능성이 얼마나 되나요?" },
  },
  {
    id: "make",
    room: "number",
    name: "수 만들기",
    line: "숫자 카드를 모두 써서 목표 수를 만들어요",
    levels: { sprout: "카드 3장, 더하기와 빼기", chef: "카드 4장, 곱하기까지", master: "카드 4장으로 24 만들기" },
    learned: "같은 수라도 만드는 길은 여러 가지예요. 목표 수를 먼저 쪼개 보면(24는 8 × 3, 6 × 4) 길이 빨리 보여요.",
    word: { en: "equal", ko: "같다" },
    say: { en: "Eight times three equals twenty-four.", ko: "8 곱하기 3은 24와 같아요." },
  },
  {
    id: "scale",
    room: "number",
    name: "저울과 상자",
    line: "양쪽에서 똑같이 덜어 내며 상자의 무게를 찾아요",
    levels: { sprout: "상자 1개", chef: "상자 여러 개", master: "상자가 양쪽에" },
    learned: "양쪽에서 똑같이 빼거나 똑같이 나누면 저울은 계속 평평해요. 이것이 방정식을 푸는 방법이에요.",
    word: { en: "balance", ko: "균형, 저울" },
    say: { en: "Take the same amount from both sides.", ko: "양쪽에서 똑같은 양을 빼세요." },
  },
  {
    id: "mirror",
    room: "shape",
    name: "거울 그림",
    line: "점선이 거울이에요. 반대쪽에 비친 모습을 칠해요",
    levels: { sprout: "작은 그림", chef: "큰 그림, 위아래 거울도", master: "거울 두 장" },
    learned: "거울에 비친 칸은 거울에서 떨어진 거리가 똑같아요. 이런 모양을 선대칭이라고 해요.",
    word: { en: "symmetry", ko: "대칭" },
    say: { en: "A butterfly has symmetry.", ko: "나비는 대칭이에요." },
  },
  {
    id: "blocks",
    room: "shape",
    name: "쌓기나무",
    line: "쌓은 개수를 세고, 다른 쪽에서 본 모양을 그려요",
    levels: { sprout: "작은 더미 세기", chef: "큰 더미 세기", master: "앞과 옆에서 본 모양" },
    learned: "한 자리씩 몇 층인지 세어 더하면 안 보이는 나무도 빠뜨리지 않아요. 앞에서 보면 줄마다 가장 높은 층만 보여요.",
    word: { en: "cube", ko: "정육면체" },
    say: { en: "How many cubes are there?", ko: "정육면체가 몇 개 있나요?" },
  },
  {
    id: "pattern",
    room: "think",
    name: "규칙 찾기",
    line: "줄지어 선 수를 보고 빈칸의 수를 알아맞혀요",
    levels: { sprout: "같은 만큼씩", chef: "곱하기와 커지는 차이", master: "꽁꽁 숨은 규칙" },
    learned: "이웃한 두 수의 차이를 적어 보세요. 차이가 같은지, 커지는지, 몇 배인지 보면 규칙이 드러나요.",
    word: { en: "pattern", ko: "규칙, 무늬" },
    say: { en: "What number comes next?", ko: "다음에 올 수는 무엇일까요?" },
  },
  {
    id: "chance",
    room: "think",
    name: "확률 실험실",
    line: "어느 쪽이 잘 나올지 짐작하고 300번 해 봐요",
    levels: { sprout: "주머니 속 구슬", chef: "주사위 1개", master: "주사위 2개" },
    learned: "경우의 수를 세면 해 보기 전에도 짐작할 수 있어요. 실험은 할 때마다 조금씩 다르지만, 많이 할수록 계산에 가까워져요.",
    word: { en: "probability", ko: "확률" },
    say: { en: "Seven is more likely than two.", ko: "7이 2보다 나올 가능성이 커요." },
  },
];
export const levelName = (g: GameInfo, level: LevelId) => g.names?.[level] ?? LEVELS.find((l) => l.id === level)!.name;
export const gameOf = (id: GameId) => GAMES.find((g) => g.id === id)!;

/** Points for one question by how many misses came first. Five questions make 100. */
const pointsFor = (misses: number) => (misses === 0 ? 20 : misses === 1 ? 12 : 4);
export const scoreOf = (misses: number[]) => misses.reduce((sum, m) => sum + pointsFor(m), 0);
export const starsOf = (score: number) => (score >= 90 ? 3 : score >= 65 ? 2 : score >= 35 ? 1 : 0);

// ───────────────────────── 수 만들기

export type Op = "+" | "−" | "×" | "÷";
export type MakeStep = { a: number; op: Op; b: number; r: number };
export type MakeQ = { cards: number[]; ops: Op[]; target: number };

/** The result, or why it cannot be done. Only whole numbers from 0 up are used. */
export function combine(a: number, op: Op, b: number): { r: number } | { why: string } {
  if (op === "+") return { r: a + b };
  if (op === "×") return { r: a * b };
  if (op === "−") return a >= b ? { r: a - b } : { why: `${a} − ${josa(b, ["은", "는"])} 0보다 작아져요. 큰 수를 먼저 골라 봐요.` };
  if (b === 0) return { why: "0으로는 나눌 수 없어요." };
  return a % b === 0 ? { r: a / b } : { why: `${josa(a, ["은", "는"])} ${byNumber(b)} 나누어떨어지지 않아요. 다른 카드를 골라 봐요.` };
}

/** Steps that turn all the cards into the target, or null. */
export function solveMake(cards: number[], ops: Op[], target: number): MakeStep[] | null {
  if (cards.length === 1) return cards[0] === target ? [] : null;
  for (let i = 0; i < cards.length; i++)
    for (let j = 0; j < cards.length; j++) {
      if (i === j) continue;
      const rest = cards.filter((_, k) => k !== i && k !== j);
      for (const op of ops) {
        if ((op === "+" || op === "×") && i > j) continue;
        const got = combine(cards[i], op, cards[j]);
        if (!("r" in got)) continue;
        const tail = solveMake([...rest, got.r], ops, target);
        if (tail) return [{ a: cards[i], op, b: cards[j], r: got.r }, ...tail];
      }
    }
  return null;
}

const MAKE: Record<LevelId, { n: number; ops: Op[]; max: number; range: [number, number] }> = {
  sprout: { n: 3, ops: ["+", "−"], max: 9, range: [2, 18] },
  chef: { n: 4, ops: ["+", "−", "×"], max: 8, range: [12, 50] },
  master: { n: 4, ops: ["+", "−", "×", "÷"], max: 9, range: [24, 24] },
};
function makeQ(level: LevelId, rnd: Rnd): MakeQ {
  const { n, ops, max, range } = MAKE[level];
  for (;;) {
    const cards = Array.from({ length: n }, () => int(rnd, 1, max));
    const target = int(rnd, ...range);
    // adding everything up would be no puzzle, and the harder levels need a times sign
    const tooEasy = level === "sprout" ? solveMake(cards, ["+"], target) : solveMake(cards, ["+", "−"], target);
    if (!tooEasy && solveMake(cards, ops, target)) return { cards, ops, target };
  }
}
export function checkMake(q: MakeQ, left: number, tries = 0): Verdict {
  if (left === q.target) return { ok: true, say: `완성! 카드를 모두 써서 ${josa(q.target, ["을", "를"])} 만들었어요.` };
  const gap = Math.abs(left - q.target);
  if (tries) return { ok: false, say: `아직 ${josa(left, ["이에요", "예요"])}. ${makeHint(q)}` };
  return { ok: false, say: `지금은 ${josa(left, ["이에요", "예요"])}. ${josa(q.target, ["이", "가"])} 되려면 ${josa(gap, ["이", "가"])} ${left < q.target ? "모자라요" : "남아요"}.` };
}
export function makeHint(q: MakeQ) {
  const s = solveMake(q.cards, q.ops, q.target)![0];
  return `처음으로 돌아가 ${s.a} ${s.op} ${josa(s.b, ["을", "를"])} 먼저 해 봐요.`;
}

// ───────────────────────── 저울과 상자

export type Pan = { box: number; one: number };
export type ScaleQ = { left: Pan; right: Pan; x: number };
export type ScaleMove = { take: "one" | "box"; n: number } | { split: number };

function scaleQ(level: LevelId, rnd: Rnd): ScaleQ {
  const x = int(rnd, 2, level === "master" ? 7 : 9);
  const b = int(rnd, 1, 9);
  if (level === "sprout") return { left: { box: 1, one: b }, right: { box: 0, one: x + b }, x };
  const more = int(rnd, 2, level === "chef" ? 4 : 3);
  const both = level === "chef" ? 0 : int(rnd, 1, 2);
  return { left: { box: more + both, one: b }, right: { box: both, one: more * x + b }, x };
}

/** Do the same to both pans, or say why it cannot be done. */
export function moveScale({ left, right }: Pick<ScaleQ, "left" | "right">, m: ScaleMove): { left: Pan; right: Pan } | { why: string } {
  if ("split" in m) {
    const all = [left.box, left.one, right.box, right.one];
    if (all.some((n) => n % m.split)) return { why: `양쪽을 똑같이 ${byNumber(m.split)} 나눌 수 없어요. 먼저 추나 상자를 덜어 볼까요?` };
    const cut = (p: Pan): Pan => ({ box: p.box / m.split, one: p.one / m.split });
    return { left: cut(left), right: cut(right) };
  }
  const name = m.take === "one" ? "추" : "상자";
  const short = left[m.take] < m.n ? "왼쪽" : right[m.take] < m.n ? "오른쪽" : null;
  if (short) return { why: `${short}에는 ${name}가 모자라요. 양쪽에서 똑같이 빼야 저울이 평평해요.` };
  const cut = (p: Pan): Pan => ({ ...p, [m.take]: p[m.take] - m.n });
  return { left: cut(left), right: cut(right) };
}
export const panText = ({ box, one }: Pan) => [box && (box === 1 ? "□" : `${box} × □`), one && `${one}`].filter(Boolean).join(" + ") || "0";

export function checkScale(q: ScaleQ, answer: number, tries = 0): Verdict {
  if (answer === q.x) return { ok: true, say: `맞아요! □에 ${josa(q.x, ["을", "를"])} 넣으면 양쪽이 모두 ${josa(q.left.box * q.x + q.left.one, ["이에요", "예요"])}.` };
  const [l, r] = [q.left, q.right].map((p) => p.box * answer + p.one);
  if (!tries) return { ok: false, say: `□에 ${josa(answer, ["을", "를"])} 넣으면 왼쪽은 ${l}, 오른쪽은 ${josa(r, ["이라", "라"])} 저울이 기울어요.` };
  const boxes = q.left.box - q.right.box;
  const rest = q.right.one - q.left.one;
  const first = `${q.right.box ? `양쪽에서 상자 ${q.right.box}개와 ` : "양쪽에서 "}추 ${josa(q.left.one, ["을", "를"])} 빼면`;
  return { ok: false, say: `${first} 상자 ${boxes}개가 ${josa(rest, ["과", "와"])} 같아져요.${boxes > 1 ? ` ${josa(rest, ["을", "를"])} ${byNumber(boxes)} 나눠 봐요.` : ""}` };
}

// ───────────────────────── 거울 그림

/** `given` cells are painted for you; `want` is what the mirrors add. Cells are numbered row by row. */
export type MirrorQ = { cols: number; rows: number; axis: "side" | "up" | "both"; given: number[]; want: number[] };

function mirrorQ(level: LevelId, i: number, rnd: Rnd): MirrorQ {
  const axis = level === "master" ? "both" : level === "chef" && i % 2 ? "up" : "side";
  const [cols, rows, n] = level === "sprout" ? [6, 5, 5] : level === "chef" ? (axis === "side" ? [8, 6, 8] : [6, 8, 8]) : [6, 6, 4];
  const w = axis === "up" ? cols : cols / 2;
  const h = axis === "side" ? rows : rows / 2;
  // grow one connected picture that touches a mirror
  const cells: [number, number][] = [[axis === "up" ? int(rnd, 0, w - 1) : w - 1, axis === "up" ? h - 1 : int(rnd, 0, h - 1)]];
  const has = (x: number, y: number) => cells.some(([a, b]) => a === x && b === y);
  while (cells.length < n) {
    const [x, y] = pick(cells, rnd);
    const [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]] as const, rnd);
    const [a, b] = [x + dx, y + dy];
    if (a >= 0 && b >= 0 && a < w && b < h && !has(a, b)) cells.push([a, b]);
  }
  const at = (x: number, y: number) => y * cols + x;
  const given = cells.map(([x, y]) => at(x, y)).sort((a, b) => a - b);
  const want = cells
    .flatMap(([x, y]) => [...(axis !== "up" ? [at(cols - 1 - x, y)] : []), ...(axis !== "side" ? [at(x, rows - 1 - y)] : []), ...(axis === "both" ? [at(cols - 1 - x, rows - 1 - y)] : [])])
    .sort((a, b) => a - b);
  return { cols, rows, axis, given, want };
}
/** On your side of the mirror, where nothing has to be painted. */
export const isGivenSide = (q: MirrorQ, cell: number) => (q.axis === "up" || cell % q.cols < q.cols / 2) && (q.axis === "side" || Math.floor(cell / q.cols) < q.rows / 2);

export function checkMirror(q: MirrorQ, painted: number[]): Verdict {
  const extra = painted.filter((c) => !q.want.includes(c)).length;
  const missing = q.want.filter((c) => !painted.includes(c)).length;
  if (!extra && !missing) return { ok: true, say: q.axis === "both" ? "완벽해요! 거울 두 장에 비친 모습 그대로예요." : "완벽해요! 접으면 꼭 맞게 겹쳐요." };
  const parts = [extra && `잘못 칠한 칸이 ${extra}개`, missing && `빠진 칸이 ${missing}개`].filter(Boolean).join(", ");
  return { ok: false, say: `${parts} 있어요. 거울에서 몇 칸 떨어져 있는지 세어 봐요.` };
}

// ───────────────────────── 쌓기나무

/** Heights by row, back row first. x grows to the right front, y to the left front. */
export type BlocksQ = { heights: number[][]; ask: "count" | "front" | "side" };

/** Can the top of every stack (and every empty place) be seen in the drawing? If not, it could be read in two ways. */
export function allVisible(h: number[][]) {
  const n = h.length;
  const H = (x: number, y: number) => (x < n && y < n ? h[y][x] : -1);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const top = h[y][x];
      let [whole, right, left] = [false, false, false];
      for (let k = 0; k < n; k++) {
        if (k && H(x + k, y + k) >= top + k) whole = true;
        if (H(x + 1 + k, y + k) >= top + 1 + k) right = true;
        if (H(x + k, y + 1 + k) >= top + 1 + k) left = true;
      }
      if (whole || (right && left)) return false;
    }
  return true;
}
const sumOf = (h: number[][]) => h.flat().reduce((a, b) => a + b, 0);
/** Heights of the columns seen from one side, left to right. */
export const viewOf = (h: number[][], from: "front" | "side") =>
  from === "front" ? h[0].map((_, x) => Math.max(...h.map((row) => row[x]))) : h.map((row) => Math.max(...row)).reverse();

function blocksQ(level: LevelId, i: number, rnd: Rnd): BlocksQ {
  const n = level === "sprout" ? 2 : 3;
  const [least, most] = level === "sprout" ? [3, 9] : level === "chef" ? [9, 18] : [7, 16];
  for (;;) {
    const heights = Array.from({ length: n }, () => Array.from({ length: n }, () => int(rnd, 0, 3)));
    const ask = level === "master" ? (i % 2 ? "side" : "front") : "count";
    const sum = sumOf(heights);
    if (sum < least || sum > most || !allVisible(heights)) continue;
    // a view with three equal columns is no puzzle
    if (ask !== "count" && new Set(viewOf(heights, ask)).size === 1) continue;
    return { heights, ask };
  }
}
export const countOf = (q: BlocksQ) => sumOf(q.heights);
export function checkCount(q: BlocksQ, answer: number, tries = 0): Verdict {
  const sum = countOf(q);
  const stacks = q.heights.flat().filter(Boolean).join(" + ");
  if (answer === sum) return { ok: true, say: `맞아요! 자리마다 세면 ${stacks} = ${sum}개예요.` };
  if (tries) return { ok: false, say: `그림 위의 숫자는 그 자리의 층수예요. 모두 더해 봐요: ${stacks}` };
  return { ok: false, say: answer < sum ? "더 있어요. 위에 있는 나무 밑에는 받쳐 주는 나무가 있어요." : "너무 많이 셌어요. 한 자리씩 몇 층인지 세어 봐요." };
}
export function checkView(q: BlocksQ, view: number[], tries = 0): Verdict {
  const from = q.ask === "side" ? "side" : "front";
  const want = viewOf(q.heights, from);
  const wrong = want.findIndex((h, i) => h !== view[i]);
  const name = from === "front" ? "앞" : "오른쪽 옆";
  if (wrong < 0) return { ok: true, say: `맞아요! ${name}에서 보면 줄마다 가장 높은 층만 보여요.` };
  const line = `왼쪽에서 ${["첫", "두", "세"][wrong]} 번째 줄`;
  return { ok: false, say: tries ? `${line}에서 가장 높은 곳은 ${want[wrong]}층이에요.` : `${line}을 다시 봐요. ${name}에 서 있다고 생각하고 그 줄에서 가장 높은 곳을 찾아요.` };
}

// ───────────────────────── 규칙 찾기

export type PatternQ = { nums: number[]; gap: number; rule: string };
type Seq = { next: (n: number[], i: number) => number; first: number[]; rule: string };

const SEQS: Record<LevelId, ((rnd: Rnd) => Seq)[]> = {
  sprout: [
    (r) => { const k = int(r, 2, 5); return { first: [int(r, 1, 9)], next: (n) => n.at(-1)! + k, rule: `${k}씩 커져요` }; },
    (r) => { const k = int(r, 6, 11); return { first: [int(r, 1, 20)], next: (n) => n.at(-1)! + k, rule: `${k}씩 커져요` }; },
    (r) => { const k = int(r, 2, 6); return { first: [int(r, 40, 60)], next: (n) => n.at(-1)! - k, rule: `${k}씩 작아져요` }; },
    (r) => { const k = pick([5, 10, 20, 25], r); return { first: [k * int(r, 1, 3)], next: (n) => n.at(-1)! + k, rule: `${k}씩 커져요` }; },
    (r) => { const k = pick([5, 10], r); return { first: [int(r, 71, 99)], next: (n) => n.at(-1)! - k, rule: `${k}씩 작아져요` }; },
  ],
  chef: [
    (r) => ({ first: [int(r, 1, 6)], next: (n) => n.at(-1)! * 2, rule: "앞의 수의 2배예요" }),
    (r) => ({ first: [int(r, 1, 3)], next: (n) => n.at(-1)! * 3, rule: "앞의 수의 3배예요" }),
    (r) => { const a = int(r, 1, 3); return { first: [int(r, 1, 9)], next: (n, i) => n.at(-1)! + a + i - 1, rule: `더하는 수가 ${a}, ${a + 1}, ${a + 2}처럼 1씩 커져요` }; },
    (r) => { const [a, b] = [int(r, 5, 9), int(r, 1, 3)]; return { first: [int(r, 2, 9)], next: (n, i) => n.at(-1)! + (i % 2 ? a : -b), rule: `${josa(a, ["을", "를"])} 더하고 ${josa(b, ["을", "를"])} 빼기를 되풀이해요` }; },
    (r) => { const k = int(r, 1, 3); return { first: [k * 64], next: (n) => n.at(-1)! / 2, rule: "앞의 수의 절반이에요" }; },
  ],
  master: [
    (r) => ({ first: [int(r, 1, 3), int(r, 3, 6)], next: (n) => n.at(-1)! + n.at(-2)!, rule: "앞의 두 수를 더한 수예요" }),
    (r) => { const s = int(r, 1, 4); return { first: [s * s], next: (_, i) => (s + i) ** 2, rule: `${s} × ${s}, ${s + 1} × ${s + 1}처럼 같은 수를 두 번 곱한 수예요` }; },
    (r) => ({ first: [int(r, 1, 5)], next: (n) => n.at(-1)! * 2 + 1, rule: "앞의 수의 2배에 1을 더한 수예요" }),
    (r) => { const s = int(r, 1, 3); return { first: [s * (s + 1)], next: (_, i) => (s + i) * (s + i + 1), rule: `${s} × ${s + 1}, ${s + 1} × ${s + 2}처럼 이웃한 두 수를 곱한 수예요` }; },
    (r) => { const a = int(r, 2, 4); return { first: [int(r, 1, 6)], next: (n, i) => n.at(-1)! + a * i, rule: `더하는 수가 ${a}, ${a * 2}, ${a * 3}처럼 ${a}씩 커져요` }; },
    (r) => ({ first: [int(r, 2, 6)], next: (n) => n.at(-1)! * 3 - 1, rule: "앞의 수의 3배에서 1을 뺀 수예요" }),
  ],
};
const LENGTH = 6;
function patternRound(level: LevelId, rnd: Rnd): PatternQ[] {
  return shuffle(SEQS[level], rnd).slice(0, ROUND).map((make) => {
    const { first, next, rule } = make(rnd);
    const nums = [...first];
    while (nums.length < LENGTH) nums.push(next(nums, nums.length));
    // the gap is late enough to see the rule first
    return { nums, gap: rnd() < 0.6 ? LENGTH - 1 : LENGTH - 2, rule };
  });
}
export function checkPattern(q: PatternQ, answer: number, tries = 0): Verdict {
  const right = q.nums[q.gap];
  if (answer === right) return { ok: true, say: `맞아요! ${q.rule}. 빈칸은 ${josa(right, ["이에요", "예요"])}.` };
  if (tries) return { ok: false, say: `규칙은 이거예요: ${q.rule}. 빈칸 바로 앞의 수는 ${josa(q.nums[q.gap - 1], ["이에요", "예요"])}.` };
  const [a, b, c] = q.nums;
  const step = (x: number, y: number) => `${y >= x ? "+" : "−"}${Math.abs(y - x)}`;
  return { ok: false, say: `앞에서부터 차이를 적어 봐요. ${a} → ${b}는 ${step(a, b)}, ${b} → ${c}는 ${step(b, c)}. 다음은요?` };
}

// ───────────────────────── 확률 실험실

export type EventId = string;
export type ChanceQ = { kind: "bag"; bag: { red: number; blue: number; yellow: number }; a: EventId; b: EventId } | { kind: "dice"; n: 1 | 2; a: EventId; b: EventId };
export type Guess = "a" | "b" | "same";
export const TRIALS = 300;
export const BALLS: Record<string, { ko: string; color: string }> = {
  red: { ko: "빨간 구슬", color: "#d9483b" },
  blue: { ko: "파란 구슬", color: "#3a78c2" },
  yellow: { ko: "노란 구슬", color: "#e2a91f" },
};
const ONE: Record<EventId, [string, (d: number) => boolean]> = {
  even: ["짝수", (d) => d % 2 === 0],
  odd: ["홀수", (d) => d % 2 === 1],
  six: ["6", (d) => d === 6],
  one: ["1", (d) => d === 1],
  big: ["5 이상", (d) => d >= 5],
  small: ["4 이하", (d) => d <= 4],
  three: ["3의 배수", (d) => d % 3 === 0],
  low: ["3 이하", (d) => d <= 3],
};
const TWO: Record<EventId, [string, (a: number, b: number) => boolean]> = {
  s7: ["합이 7", (a, b) => a + b === 7],
  s2: ["합이 2", (a, b) => a + b === 2],
  s12: ["합이 12", (a, b) => a + b === 12],
  s4: ["합이 4", (a, b) => a + b === 4],
  s10: ["합이 10", (a, b) => a + b === 10],
  s9up: ["합이 9 이상", (a, b) => a + b >= 9],
  twins: ["두 눈이 같음", (a, b) => a === b],
  even: ["합이 짝수", (a, b) => (a + b) % 2 === 0],
  odd: ["합이 홀수", (a, b) => (a + b) % 2 === 1],
};
const PAIRS: Record<"chef" | "master", [EventId, EventId][]> = {
  chef: [["even", "odd"], ["even", "six"], ["big", "small"], ["three", "big"], ["one", "six"], ["low", "three"], ["small", "even"], ["one", "big"], ["low", "even"]],
  master: [["s7", "s2"], ["s7", "s12"], ["s2", "s12"], ["s7", "twins"], ["even", "odd"], ["s9up", "s7"], ["s4", "s10"], ["twins", "s2"], ["s9up", "twins"], ["s7", "s4"]],
};
const faces = [1, 2, 3, 4, 5, 6];

export const eventName = (q: ChanceQ, id: EventId) => (q.kind === "bag" ? BALLS[id].ko : (q.n === 1 ? ONE : TWO)[id][0]);
/** How many of the equally likely cases count, out of how many. */
export function waysOf(q: ChanceQ, id: EventId): [number, number] {
  if (q.kind === "bag") return [q.bag[id as "red"], q.bag.red + q.bag.blue + q.bag.yellow];
  if (q.n === 1) return [faces.filter(ONE[id][1]).length, 6];
  return [faces.flatMap((a) => faces.filter((b) => TWO[id][1](a, b))).length, 36];
}
export function rightGuess(q: ChanceQ): Guess {
  const d = waysOf(q, q.a)[0] - waysOf(q, q.b)[0];
  return d > 0 ? "a" : d < 0 ? "b" : "same";
}
/** The experiment: the same tries are counted for both sides. */
export function runTrials(q: ChanceQ, n = TRIALS, rnd: Rnd = Math.random): { a: number; b: number } {
  const out = { a: 0, b: 0 };
  const bag = q.kind === "bag" ? Object.entries(q.bag).flatMap(([c, k]) => Array<string>(k).fill(c)) : [];
  for (let i = 0; i < n; i++) {
    const ball = q.kind === "bag" ? pick(bag, rnd) : "";
    const [d, e] = [int(rnd, 1, 6), int(rnd, 1, 6)];
    const hit = (id: EventId) => (q.kind === "bag" ? ball === id : q.n === 1 ? ONE[id][1](d) : TWO[id][1](d, e));
    if (hit(q.a)) out.a++;
    if (hit(q.b)) out.b++;
  }
  return out;
}
function chanceRound(level: LevelId, rnd: Rnd): ChanceQ[] {
  if (level === "sprout")
    return round((i) => {
      const [a, b] = shuffle(["red", "blue", "yellow"], rnd);
      const same = i === 3;
      const few = int(rnd, 1, 3);
      const bag = { red: 0, blue: 0, yellow: 0, [a]: same ? few + 1 : few + int(rnd, 2, 3), [b]: same ? few + 1 : few } as { red: number; blue: number; yellow: number };
      const third = (["red", "blue", "yellow"] as const).find((c) => c !== a && c !== b)!;
      bag[third] = i > 1 ? int(rnd, 1, 4) : 0;
      return rnd() < 0.5 ? { kind: "bag", bag, a, b } : { kind: "bag", bag, a: b, b: a };
    });
  return shuffle(PAIRS[level], rnd)
    .slice(0, ROUND)
    .map((p) => {
      const [a, b] = shuffle(p, rnd);
      return { kind: "dice", n: level === "chef" ? 1 : 2, a, b };
    });
}
export function checkChance(q: ChanceQ, guess: Guess): Verdict {
  const right = rightGuess(q);
  const [wa, all] = waysOf(q, q.a);
  const [wb] = waysOf(q, q.b);
  const unit = q.kind === "bag" ? "개" : "가지";
  const count = `${all}${unit} 가운데 "${eventName(q, q.a)}"${q.kind === "bag" ? "은" : "인 경우는"} ${wa}${unit}, "${eventName(q, q.b)}"${q.kind === "bag" ? "은" : "인 경우는"} ${wb}${unit}예요.`;
  const end = right === "same" ? "수가 같으니 나올 가능성도 똑같아요." : `그래서 "${eventName(q, q[right])}" 쪽이 더 잘 나와요.`;
  return { ok: guess === right, say: `${guess === right ? "잘 짐작했어요!" : "다시 세어 볼까요?"} ${count} ${end}` };
}

// ───────────────────────── 한 판

const REAL: Record<RealId, RealLevels> = { plan, measure, data, grow, change, judge };
const real = (game: RealId, level: LevelId, rnd: Rnd) => () => realRound(REAL[game][level], rnd);

export type Questions = Record<RealId, RealQ> & { deal: LifeQ; clock: LifeQ; share: LifeQ; make: MakeQ; scale: ScaleQ; mirror: MirrorQ; blocks: BlocksQ; pattern: PatternQ; chance: ChanceQ };
export function newRound<G extends GameId>(game: G, level: LevelId, rnd: Rnd = Math.random): Questions[G][] {
  const make: { [K in GameId]: () => Questions[K][] } = {
    deal: () => lifeRound("deal", level, rnd),
    clock: () => lifeRound("clock", level, rnd),
    share: () => lifeRound("share", level, rnd),
    plan: real("plan", level, rnd),
    measure: real("measure", level, rnd),
    data: real("data", level, rnd),
    grow: real("grow", level, rnd),
    change: real("change", level, rnd),
    judge: real("judge", level, rnd),
    make: () => round(() => makeQ(level, rnd)),
    scale: () => round(() => scaleQ(level, rnd)),
    mirror: () => round((i) => mirrorQ(level, i, rnd)),
    blocks: () => round((i) => blocksQ(level, i, rnd)),
    pattern: () => patternRound(level, rnd),
    chance: () => chanceRound(level, rnd),
  };
  return make[game]();
}
