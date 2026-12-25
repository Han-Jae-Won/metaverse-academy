import type { TimePhase } from "./timeOfDay";

/** Fish data and the rules of the fishing game. No stores or browser code here, so it can be tested on its own. */
export type Rarity = "junk" | "common" | "uncommon" | "rare" | "legend";
export type Fish = {
  id: string;
  name: string;
  en: string;
  rarity: Rarity;
  /** Smallest and largest size in cm. */
  size: [number, number];
  /** Only bites at these times of day; any time when missing. */
  when?: TimePhase[];
  fact: string;
  sentence: { en: string; ko: string };
  look: { shape: "fish" | "long" | "shrimp" | "crayfish" | "turtle" | "boot" | "can"; color: string; belly: string; fin: string; mark?: "spots" | "stripe"; whiskers?: boolean };
};

export const RARITY: Record<Rarity, { name: string; coins: number; weight: number; chip: string }> = {
  junk: { name: "연못 청소", coins: 1, weight: 9, chip: "bg-slate-100 text-slate-600" },
  common: { name: "흔함", coins: 2, weight: 56, chip: "bg-slate-100 text-slate-700" },
  uncommon: { name: "가끔", coins: 4, weight: 25, chip: "bg-emerald-100 text-emerald-800" },
  rare: { name: "희귀", coins: 8, weight: 8.5, chip: "bg-sky-100 text-sky-800" },
  legend: { name: "전설", coins: 30, weight: 1.5, chip: "bg-amber-100 text-amber-800" },
};

export const CATCHES: Fish[] = [
  { id: "minnow", name: "피라미", en: "minnow", rarity: "common", size: [6, 14], fact: "맑은 물에서 떼를 지어 헤엄쳐요.", sentence: { en: "Minnows swim in a group.", ko: "피라미는 무리 지어 헤엄쳐요." }, look: { shape: "fish", color: "#8fb4c4", belly: "#eef5f7", fin: "#6d95a8", mark: "stripe" } },
  { id: "goldfish", name: "금붕어", en: "goldfish", rarity: "common", size: [8, 20], fact: "사람들이 붕어를 오랫동안 길러서 만든 물고기예요.", sentence: { en: "The goldfish is orange.", ko: "그 금붕어는 주황색이에요." }, look: { shape: "fish", color: "#f28a30", belly: "#ffd9a0", fin: "#f5a94f" } },
  { id: "crucian", name: "붕어", en: "crucian carp", rarity: "common", size: [12, 32], fact: "잉어와 닮았지만 입가에 수염이 없어요.", sentence: { en: "I caught a crucian carp!", ko: "붕어를 잡았어요!" }, look: { shape: "fish", color: "#8c8a52", belly: "#e6dfb4", fin: "#6f6b3e" } },
  { id: "loach", name: "미꾸라지", en: "loach", rarity: "common", size: [8, 18], fact: "물속에 산소가 모자라면 물 위로 올라와 공기를 마셔요.", sentence: { en: "The loach is very slippery.", ko: "미꾸라지는 아주 미끌미끌해요." }, look: { shape: "long", color: "#8a6b45", belly: "#d9c096", fin: "#6b5236", mark: "spots", whiskers: true } },
  { id: "shrimp", name: "민물새우", en: "shrimp", rarity: "common", size: [2, 6], fact: "놀라면 꼬리를 튕겨 뒤로 도망가요.", sentence: { en: "The shrimp is so small.", ko: "새우가 아주 작아요." }, look: { shape: "shrimp", color: "#e79a86", belly: "#f6c9ba", fin: "#c9705c" } },
  { id: "crayfish", name: "가재", en: "crayfish", rarity: "common", size: [5, 13], fact: "집게발이 떨어져도 다시 자라나요.", sentence: { en: "Be careful of its claws!", ko: "집게발을 조심하세요!" }, look: { shape: "crayfish", color: "#b5432f", belly: "#d96a4f", fin: "#8f2f20" } },
  { id: "carp", name: "잉어", en: "carp", rarity: "uncommon", size: [30, 80], fact: "입가에 수염이 두 쌍 있어요.", sentence: { en: "This carp is really heavy.", ko: "이 잉어는 정말 무거워요." }, look: { shape: "fish", color: "#a8793a", belly: "#efd9a3", fin: "#7f5826", whiskers: true } },
  { id: "bass", name: "배스", en: "bass", rarity: "uncommon", size: [20, 55], fact: "큰 입으로 작은 물고기를 한입에 삼켜요.", sentence: { en: "A bass has a big mouth.", ko: "배스는 입이 커요." }, look: { shape: "fish", color: "#5f8a4c", belly: "#e4ecc9", fin: "#44683a", mark: "stripe" } },
  { id: "trout", name: "송어", en: "trout", rarity: "uncommon", size: [25, 60], when: ["morning", "day"], fact: "차갑고 깨끗한 물을 좋아해요.", sentence: { en: "Trout like cold, clean water.", ko: "송어는 차갑고 깨끗한 물을 좋아해요." }, look: { shape: "fish", color: "#7e9b8d", belly: "#f3d3cc", fin: "#5c7a6d", mark: "spots" } },
  { id: "catfish", name: "메기", en: "catfish", rarity: "uncommon", size: [30, 90], when: ["sunset", "night"], fact: "어두운 물속에서도 긴 수염으로 먹이를 찾아요.", sentence: { en: "Catfish come out at night.", ko: "메기는 밤에 나와요." }, look: { shape: "long", color: "#4d5660", belly: "#c5cbcf", fin: "#363e47", whiskers: true } },
  { id: "turtle", name: "거북", en: "turtle", rarity: "uncommon", size: [12, 28], fact: "등딱지는 갈비뼈와 이어져 있어서 벗을 수 없어요.", sentence: { en: "The turtle is slow on land.", ko: "거북은 땅에서 느려요." }, look: { shape: "turtle", color: "#5d7a3a", belly: "#a8b56a", fin: "#7f9950" } },
  { id: "salmon", name: "연어", en: "salmon", rarity: "rare", size: [50, 95], when: ["morning", "sunset"], fact: "바다에서 살다가 태어난 강으로 돌아와 알을 낳아요.", sentence: { en: "Salmon go back to their home river.", ko: "연어는 고향 강으로 돌아가요." }, look: { shape: "fish", color: "#d4695a", belly: "#f7c9b8", fin: "#6f7f6a", mark: "spots" } },
  { id: "eel", name: "뱀장어", en: "eel", rarity: "rare", size: [40, 100], when: ["night"], fact: "강에서 살다가 먼바다로 가서 알을 낳아요.", sentence: { en: "An eel looks like a snake.", ko: "뱀장어는 뱀처럼 생겼어요." }, look: { shape: "long", color: "#3c4a3f", belly: "#c9c78a", fin: "#2b362e" } },
  { id: "sturgeon", name: "철갑상어", en: "sturgeon", rarity: "rare", size: [80, 180], fact: "공룡이 살던 때부터 있던 아주 오래된 물고기예요.", sentence: { en: "Sturgeon lived with the dinosaurs.", ko: "철갑상어는 공룡과 같은 때에 살았어요." }, look: { shape: "long", color: "#6b7682", belly: "#dfe4e8", fin: "#4d5762", mark: "stripe", whiskers: true } },
  { id: "golden", name: "황금 잉어", en: "golden carp", rarity: "legend", size: [90, 130], fact: "아주 드물게 나타나는 이 연못의 주인이에요.", sentence: { en: "It is a dream come true!", ko: "꿈이 이루어졌어요!" }, look: { shape: "fish", color: "#eab308", belly: "#fef3c7", fin: "#d97706", whiskers: true } },
  { id: "boot", name: "낡은 장화", en: "old boot", rarity: "junk", size: [24, 30], fact: "연못이 깨끗해졌어요. 고마워요!", sentence: { en: "Whose boot is this?", ko: "이건 누구 장화예요?" }, look: { shape: "boot", color: "#7a5a3c", belly: "#5b4129", fin: "#3f2d1c" } },
  { id: "can", name: "빈 깡통", en: "empty can", rarity: "junk", size: [10, 14], fact: "연못이 깨끗해졌어요. 고마워요!", sentence: { en: "Please recycle this can.", ko: "이 깡통을 재활용해 주세요." }, look: { shape: "can", color: "#b9c2c9", belly: "#e3e8eb", fin: "#c2553f" } },
];

/** What goes in the fish guide: everything but the rubbish. */
export const FISH = CATCHES.filter((f) => f.rarity !== "junk");

/** Something bites: first how rare it is, then which one of those is around at this time of day. */
export function pickCatch(phase: TimePhase, rnd: () => number = Math.random): Fish {
  const total = Object.values(RARITY).reduce((n, r) => n + r.weight, 0);
  let roll = rnd() * total;
  let rarity: Rarity = "common";
  for (const [id, r] of Object.entries(RARITY) as [Rarity, { weight: number }][]) {
    if (roll < r.weight) {
      rarity = id;
      break;
    }
    roll -= r.weight;
  }
  const around = CATCHES.filter((f) => f.rarity === rarity && (!f.when || f.when.includes(phase)));
  return around[Math.floor(rnd() * around.length)];
}

/** Small ones are more common than big ones. */
export function pickSize(f: Fish, rnd: () => number = Math.random) {
  const [lo, hi] = f.size;
  return Math.round((lo + (hi - lo) * rnd() ** 1.6) * 10) / 10;
}

/* ---------------- reeling in ---------------- */

/**
 * The fish pulls left and right on a bar (0..1). Holding the button moves your zone right,
 * letting go lets it drift left. Keep the fish inside the zone until `progress` reaches 1.
 */
/** practice: the first lesson. guided: the next few, while the button still coaches. */
export type Fight = Rarity | "practice" | "guided";
export type Reel = { fish: number; fishV: number; aim: number; turnIn: number; zone: number; zoneV: number; width: number; progress: number };

const FIGHT: Record<Fight, { width: number; speed: number; rest: number }> = {
  practice: { width: 0.46, speed: 0.2, rest: 2 },
  guided: { width: 0.42, speed: 0.24, rest: 1.8 },
  junk: { width: 0.36, speed: 0.15, rest: 1.6 },
  common: { width: 0.33, speed: 0.32, rest: 1.3 },
  uncommon: { width: 0.29, speed: 0.46, rest: 1.1 },
  rare: { width: 0.25, speed: 0.62, rest: 0.95 },
  legend: { width: 0.22, speed: 0.75, rest: 0.85 },
};

export function startReel(fight: Fight): Reel {
  return { fish: 0.5, fishV: 0, aim: 0.5, turnIn: 0.7, zone: 0.5, zoneV: 0, width: FIGHT[fight].width, progress: 0.35 };
}

export function inZone(r: Reel) {
  return Math.abs(r.fish - r.zone) <= r.width / 2;
}

/** What a good player would do now: hold to go right, let go to drift left. Looks a moment ahead, because the zone keeps gliding. */
export function shouldHold(r: Reel) {
  return r.zone + r.zoneV * 0.35 < r.fish;
}

/** Advances the fight by `dt` seconds (changes `r`). */
export function stepReel(r: Reel, fight: Fight, holding: boolean, dt: number, rnd: () => number = Math.random) {
  const f = FIGHT[fight];
  r.turnIn -= dt;
  if (r.turnIn <= 0) {
    r.aim = 0.08 + rnd() * 0.84;
    r.turnIn = f.rest * (0.6 + rnd() * 0.8);
  }
  const want = Math.max(-f.speed, Math.min(f.speed, (r.aim - r.fish) * 4));
  r.fishV += (want - r.fishV) * Math.min(1, dt * 5);
  r.fish = Math.max(0.03, Math.min(0.97, r.fish + r.fishV * dt));

  r.zoneV = (r.zoneV + (holding ? 2.2 : -2.2) * dt) * (1 - Math.min(1, dt * 1.8));
  r.zone += r.zoneV * dt;
  const half = r.width / 2;
  if (r.zone < half || r.zone > 1 - half) {
    r.zone = Math.max(half, Math.min(1 - half, r.zone));
    r.zoneV = 0;
  }
  // the fish never gets away while you are learning
  const floor = fight === "practice" ? 0.12 : 0;
  r.progress = Math.max(floor, Math.min(1, r.progress + (inZone(r) ? 0.27 : -0.22) * dt));
}
