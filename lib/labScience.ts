/**
 * The science lab: what can be tried, what happens, and what to say about it.
 * The learner guesses, changes one thing at a time, and reads the answer off their own results.
 * No imports, so scripts/lab.test.mjs can run it.
 */
export type LabId = "volcano" | "ramp";
export type Variable = { id: string; name: string; options: string[] };
/** Which option is chosen for each variable, in the order of the lab's variables. */
export type Setup = number[];
export type Trial = { setup: Setup; values: number[] };
export type Lab = { id: LabId; name: string; line: string; variables: Variable[]; start: Setup; results: { name: string; unit: string }[] };

export const LABS: Record<LabId, Lab> = {
  volcano: {
    id: "volcano",
    name: "화산 폭발",
    line: "베이킹 소다에 식초를 부으면 거품이 솟아요. 무엇을 바꾸면 더 높이 솟을까요?",
    variables: [
      { id: "soda", name: "소다", options: ["1숟가락", "2숟가락", "3숟가락"] },
      { id: "liquid", name: "액체", options: ["식초", "레몬즙", "물"] },
      { id: "cups", name: "액체의 양", options: ["1컵", "2컵", "3컵", "4컵"] },
      { id: "soap", name: "주방 세제", options: ["없음", "한 방울"] },
    ],
    start: [1, 0, 0, 0],
    results: [{ name: "거품 높이", unit: "cm" }],
  },
  ramp: {
    id: "ramp",
    name: "공 굴리기",
    line: "빗면에서 공을 굴려 시간과 거리를 재요. 공은 크기가 모두 같아요.",
    variables: [
      { id: "ball", name: "공", options: ["나무 10g", "유리 35g", "쇠 110g"] },
      { id: "height", name: "빗면 높이", options: ["10cm", "20cm", "30cm"] },
      { id: "floor", name: "바닥", options: ["마루", "카펫", "잔디"] },
    ],
    start: [0, 1, 0],
    results: [
      { name: "내려온 시간", unit: "초" },
      { name: "굴러간 거리", unit: "m" },
    ],
  },
};

const G = 9.8;
export const RAMP_LENGTH = 1;
/** How strongly each floor slows a rolling ball. */
const DRAG = [0.05, 0.12, 0.2];

/** A solid ball rolling down the ramp and along the floor. Its weight cancels out, so it is not in here. */
export function rollOf([, height, floor]: Setup) {
  const h = (height + 1) / 10;
  const down = (5 / 7) * G * (h / RAMP_LENGTH);
  const time = Math.sqrt((2 * RAMP_LENGTH) / down);
  const speed = down * time;
  const slow = (5 / 7) * G * DRAG[floor];
  const total = time + speed / slow;
  return {
    time,
    total,
    distance: (speed * speed) / (2 * slow),
    /** Metres along the ramp and then the floor, `t` seconds after letting go. */
    at(t: number) {
      if (t < time) return (down * t * t) / 2;
      const s = Math.min(t, total) - time;
      return RAMP_LENGTH + speed * s - (slow * s * s) / 2;
    },
  };
}

const round = (n: number) => Math.round(n * 10) / 10;
export function measure(lab: LabId, setup: Setup): number[] {
  if (lab === "ramp") {
    const r = rollOf(setup);
    return [round(r.time), round(r.distance)];
  }
  const [soda, liquid, cups, soap] = setup;
  // one spoon of soda is used up by about one small cup (65 mL) of vinegar or lemon juice; water does not react
  const gas = liquid === 2 ? 0 : Math.min(soda + 1, cups + 1);
  return [gas * (soap ? 10 : 6)];
}

export type Question = {
  id: string;
  lab: LabId;
  ask: string;
  choices: [string, string, string];
  answer: number;
  why: string;
  /** The one variable to change, and how many of its options have to be tried. */
  vary: string;
  need: number;
  /** A fair set of trials that still does not show the answer: what to try next. */
  missing?: (fair: Trial[]) => string | null;
};

const noFoam = (fair: Trial[]) => (fair.every((t) => t.values[0] === 0) ? "물로는 거품이 나지 않아 비교할 수 없어요. 식초나 레몬즙으로 해 봐요." : null);

export const QUESTIONS: Question[] = [
  {
    id: "volcano-liquid",
    lab: "volcano",
    ask: "소다에 부으면 거품이 솟는 액체는 무엇일까요?",
    choices: ["식초, 레몬즙, 물 모두", "식초와 레몬즙", "식초만"],
    answer: 1,
    why: "식초와 레몬즙은 신맛이 나는 산성 액체예요. 산성 액체가 소다를 만나면 이산화 탄소라는 기체가 생겨 거품이 솟아요. 물은 산성이 아니라서 소다를 녹이기만 해요.",
    vary: "liquid",
    need: 3,
  },
  {
    id: "volcano-soap",
    lab: "volcano",
    ask: "주방 세제를 한 방울 넣으면 거품이 어떻게 될까요?",
    choices: ["더 높이 솟아요", "그대로예요", "더 낮아져요"],
    answer: 0,
    why: "생긴 기체의 양은 같아요. 하지만 세제가 얇은 막으로 기체를 감싸서 거품이 쉽게 터지지 않고 쌓여요.",
    vary: "soap",
    need: 2,
    missing: noFoam,
  },
  {
    id: "volcano-cups",
    lab: "volcano",
    ask: "소다는 그대로 두고 식초만 늘리면 거품은 어떻게 될까요?",
    choices: ["늘린 만큼 계속 높아져요", "양과 상관없이 똑같아요", "높아지다가 멈춰요"],
    answer: 2,
    why: "소다가 식초와 만나 다 쓰이면, 식초를 더 부어도 기체가 더 생기지 않아요. 더 높이 솟게 하려면 소다도 함께 늘려야 해요.",
    vary: "cups",
    need: 3,
    missing: (fair) => {
      const heights = [...fair].sort((a, b) => a.setup[2] - b.setup[2]).map((t) => t.values[0]);
      if (noFoam(fair)) return noFoam(fair);
      const rises = heights.some((h, i) => i > 0 && h > heights[i - 1]);
      const stops = heights.some((h, i) => i > 0 && h === heights[i - 1]);
      if (rises && stops) return null;
      return fair[0].setup[0] === 0 ? "소다 1숟가락은 1컵에서 벌써 다 쓰여요. 소다를 2숟가락으로 두고 액체의 양을 바꿔 봐요." : "좋아요. 아직 안 해 본 양으로 한 번 더 해 봐요.";
    },
  },
  {
    id: "ramp-weight",
    lab: "ramp",
    ask: "크기가 같다면, 무거운 공과 가벼운 공 중 무엇이 빗면을 먼저 내려올까요?",
    choices: ["무거운 공", "가벼운 공", "거의 동시에 내려와요"],
    answer: 2,
    why: "무거운 공은 더 세게 당겨지지만, 그만큼 움직이게 하기도 더 어려워요. 두 가지가 딱 맞아서 무게가 달라도 거의 동시에 내려와요.",
    vary: "ball",
    need: 2,
  },
  {
    id: "ramp-height",
    lab: "ramp",
    ask: "빗면을 더 높이면 공은 바닥에서 얼마나 멀리 굴러갈까요?",
    choices: ["더 멀리 가요", "더 가까이 가요", "똑같이 가요"],
    answer: 0,
    why: "높은 곳에 있는 공은 더 큰 에너지를 가지고 있어요. 그래서 더 빠르게 내려오고 더 멀리 굴러가요.",
    vary: "height",
    need: 2,
  },
  {
    id: "ramp-floor",
    lab: "ramp",
    ask: "공이 가장 멀리 굴러가는 바닥은 어디일까요?",
    choices: ["잔디", "마루", "카펫"],
    answer: 1,
    why: "공이 구를 때 바닥은 공을 조금씩 붙잡아요. 폭신하고 울퉁불퉁한 바닥일수록 세게 붙잡아서 공이 빨리 멈춰요.",
    vary: "floor",
    need: 3,
  },
];

const hasBatchim = (word: string) => {
  const last = word.charCodeAt(word.length - 1) - 0xac00;
  return last >= 0 && last < 11172 && last % 28 > 0;
};
/** josa("액체", "을", "를") → "액체를" */
export const josa = (word: string, withFinal: string, without: string) => word + (hasBatchim(word) ? withFinal : without);

const changed = (a: Setup, b: Setup) => a.flatMap((v, i) => (v === b[i] ? [] : [i]));

export type Progress = { ready: boolean; hint: string; /** Trials that can be compared fairly for this question. */ fair: Trial[] };

/** Looks through the trials for a set where only the variable in question differs. */
export function judge(q: Question, trials: Trial[]): Progress {
  const { variables } = LABS[q.lab];
  const at = variables.findIndex((v) => v.id === q.vary);
  const name = variables[at].name;
  if (!trials.length) return { ready: false, fair: [], hint: "먼저 그대로 한 번 해 봐요." };

  const groups = new Map<string, Trial[]>();
  for (const t of trials) {
    const key = t.setup.filter((_, i) => i !== at).join();
    const group = groups.get(key) ?? [];
    if (!group.some((g) => g.setup[at] === t.setup[at])) groups.set(key, [...group, t]);
  }
  const sets = [...groups.values()].filter((g) => g.length >= q.need);
  const done = sets.find((g) => !q.missing?.(g));
  if (done) return { ready: true, fair: done, hint: "비교할 결과가 모였어요. 표를 보고 답해 봐요." };

  const last = trials[trials.length - 1];
  const fair = groups.get(last.setup.filter((_, i) => i !== at).join())!;
  const say = (hint: string) => ({ ready: false, fair: fair.length > 1 ? fair : [], hint });
  if (fair.length >= q.need) return say(q.missing!(fair)!);
  if (fair.length > 1) return say(`잘 비교하고 있어요. ${josa(name, "을", "를")} 하나 더 바꿔 봐요.`);
  if (trials.length > 1) {
    const diff = changed(trials[trials.length - 2].setup, last.setup);
    if (diff.length > 1) return say(`한꺼번에 ${diff.length}가지를 바꾸면 무엇 때문에 달라졌는지 알 수 없어요. ${name}만 바꿔 봐요.`);
    if (diff.length === 1) return say(`이번 질문은 ${josa(name, "이", "가")} 궁금해요. 다른 것은 그대로 두고 ${name}만 바꿔 봐요.`);
    return say(`같은 방법으로 하면 같은 결과가 나와요. 이제 ${name}만 바꿔 봐요.`);
  }
  return say(`첫 결과가 나왔어요. 다른 것은 그대로 두고 ${name}만 바꿔 봐요.`);
}

/* ------------------------------------------------------------------ */
/* Growing a plant, one watering a day                                  */
/* ------------------------------------------------------------------ */

export type Stage = "soil" | "sprout" | "seedling" | "leaves" | "tall" | "bud" | "flower" | "green" | "pod" | "ripe";
export const SEEN: Record<Stage, string> = {
  soil: "아직 흙만 보여요",
  sprout: "흙을 뚫고 싹이 나왔어요",
  seedling: "떡잎 두 장이 벌어졌어요",
  leaves: "떡잎 위로 본잎이 나왔어요",
  tall: "줄기가 길어지고 잎이 많아졌어요",
  bud: "꽃봉오리가 맺혔어요",
  flower: "꽃이 활짝 피었어요",
  green: "초록색 열매가 달렸어요",
  pod: "꼬투리가 달렸어요",
  ripe: "열매가 빨갛게 익었어요",
};
/** What is going on inside, told once the learner has looked. */
export const BEHIND: Record<Stage, string> = {
  soil: "씨앗은 흙 속에서 물을 빨아들여 통통해지고, 먼저 뿌리를 내려요.",
  sprout: "싹은 떡잎에 모아 둔 양분으로 자라요. 아직 스스로 양분을 만들지 못해요.",
  seedling: "떡잎은 씨앗 속에 들어 있던 첫 잎이에요. 본잎이 나올 때까지 양분을 줘요.",
  leaves: "이제 잎이 햇빛과 물과 이산화 탄소로 양분을 만들어요. 이것을 광합성이라고 해요.",
  tall: "뿌리가 빨아들인 물은 줄기를 타고 잎까지 올라가요.",
  bud: "꽃봉오리 안에는 꽃잎과 암술, 수술이 접혀 있어요.",
  flower: "벌과 나비가 꽃가루를 옮겨 주면 씨앗이 생길 수 있어요. 스스로 꽃가루받이를 하는 꽃도 있어요.",
  green: "꽃이 진 자리에 열매가 생겨요. 열매는 씨앗을 감싸 지켜 줘요.",
  pod: "꼬투리는 강낭콩의 열매예요. 안에 새 씨앗이 줄지어 들어 있어요.",
  ripe: "빨갛고 달콤해진 열매는 새와 동물이 먹고 씨앗을 멀리 퍼뜨려 줘요.",
};

export type SeedId = "bean" | "morning" | "sunflower" | "tomato";
export type Seed = { id: SeedId; name: string; price: number; reward: number; real: string; days: { cm: number; stage: Stage }[]; done: string };
const d = (cm: number, stage: Stage) => ({ cm, stage });
export const SEEDS: Seed[] = [
  {
    id: "bean",
    name: "강낭콩",
    price: 0,
    reward: 15,
    real: "진짜 강낭콩은 두세 달쯤 걸려요.",
    days: [d(0, "soil"), d(2, "sprout"), d(6, "seedling"), d(16, "leaves"), d(32, "flower"), d(40, "pod")],
    done: "꼬투리 속 콩을 다시 심으면 또 강낭콩이 자라요. 이렇게 이어지는 것을 식물의 한살이라고 해요.",
  },
  {
    id: "morning",
    name: "나팔꽃",
    price: 10,
    reward: 30,
    real: "진짜 나팔꽃은 두 달쯤 지나야 꽃이 펴요.",
    days: [d(0, "soil"), d(2, "sprout"), d(5, "seedling"), d(18, "leaves"), d(70, "tall"), d(110, "bud"), d(140, "flower")],
    done: "나팔꽃은 아침에 피고 낮이면 시들어요. 줄기는 다른 물건을 감고 올라가요.",
  },
  {
    id: "sunflower",
    name: "해바라기",
    price: 15,
    reward: 40,
    real: "진짜 해바라기는 석 달쯤 걸려요.",
    days: [d(0, "soil"), d(3, "sprout"), d(7, "seedling"), d(22, "leaves"), d(65, "tall"), d(110, "tall"), d(145, "bud"), d(170, "flower")],
    done: "해바라기 꽃 한 송이는 작은 꽃 수백 송이가 모인 거예요. 그래서 씨앗도 아주 많이 생겨요.",
  },
  {
    id: "tomato",
    name: "방울토마토",
    price: 20,
    reward: 50,
    real: "진짜 방울토마토는 서너 달쯤 걸려요.",
    days: [d(0, "soil"), d(2, "sprout"), d(4, "seedling"), d(12, "leaves"), d(30, "tall"), d(55, "tall"), d(80, "flower"), d(100, "green"), d(110, "ripe")],
    done: "토마토를 반으로 자르면 씨앗이 보여요. 씨앗이 들어 있으니 토마토는 식물의 열매예요.",
  },
];
export const seedOf = (id: SeedId) => SEEDS.find((s) => s.id === id)!;

/** Pictures that a child could fairly mix up are never offered together. */
const ALIKE: Partial<Record<Stage, Stage[]>> = {
  soil: ["seedling"],
  sprout: ["seedling"],
  seedling: ["sprout"],
  leaves: ["sprout", "seedling"],
  tall: ["sprout", "seedling"],
};
/** Three things to say about today's plant; only one is what the picture shows. */
export function lookChoices(seed: Seed, day: number): Stage[] {
  const now = seed.days[day - 1].stage;
  const others = (["sprout", "bud", "ripe", "seedling", "flower"] as Stage[]).filter((s) => s !== now && !ALIKE[now]?.includes(s));
  const pick = [others[day % others.length], others[(day + 1) % others.length]];
  pick.splice((day * 2) % 3, 0, now);
  return pick;
}

/** Whole days from one YYYY-MM-DD to another. */
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
