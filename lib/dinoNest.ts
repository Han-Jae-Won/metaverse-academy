import type { DinoId } from "./dinosaurs";
import type { Vec2 } from "./world/map";

/**
 * Two things to do on Dinosaur Island besides watching: hatching an egg (one a day)
 * and telling whose footprints lie on the ground (five sets a day).
 * No Three.js or DOM, so `npm test` can check every rule.
 */

// ── hatchery ─────────────────────────────────────────────────────────────
export const HATCH_REWARD = 10;
export const HATCH_FIRST_BONUS = 5;
export const HATCH_COMPLETE_REWARD = 60;

/** Saved with the account as the species id, so never rename one. */
export type Baby = { id: DinoId; name: string; en: string; emoji: string; shell: string; spots: string; fact: string; sentence: { en: string; ko: string } };

export const BABIES: Baby[] = [
  {
    id: "triceratops",
    name: "아기 트리케라톱스",
    en: "baby Triceratops",
    emoji: "🦏",
    shell: "#e6cfa6",
    spots: "#a9784d",
    fact: "아기 때는 뿔이 짧고 뭉툭했어요. 자라면서 길어지고 휘는 방향도 바뀌었어요.",
    sentence: { en: "The baby has tiny horns.", ko: "아기는 뿔이 아주 작아요." },
  },
  {
    id: "parasauro",
    name: "아기 파라사우롤로푸스",
    en: "baby Parasaurolophus",
    emoji: "🎺",
    shell: "#cfe0c0",
    spots: "#6f8f5b",
    fact: "어린 화석을 보면 볏이 작은 혹 같아요. 긴 볏은 자라면서 생겼어요.",
    sentence: { en: "Its crest will grow longer.", ko: "볏은 점점 더 길어질 거예요." },
  },
  {
    id: "brachio",
    name: "아기 브라키오사우루스",
    en: "baby Brachiosaurus",
    emoji: "🦕",
    shell: "#d8dcd2",
    spots: "#7f897e",
    fact: "목 긴 공룡도 알은 생각보다 작았어요. 작은 아기가 여러 해 동안 쑥쑥 자라 거인이 됐어요.",
    sentence: { en: "A small egg can become a giant.", ko: "작은 알이 거인이 될 수 있어요." },
  },
  {
    id: "stego",
    name: "아기 스테고사우루스",
    en: "baby Stegosaurus",
    emoji: "🌿",
    shell: "#dfe3b4",
    spots: "#8a9a4e",
    fact: "미국에서 아기 스테고사우루스의 작은 발자국 화석이 발견됐어요.",
    sentence: { en: "The baby leaves tiny footprints.", ko: "아기가 조그만 발자국을 남겨요." },
  },
  {
    id: "ankylo",
    name: "아기 안킬로사우루스",
    en: "baby Ankylosaurus",
    emoji: "🛡️",
    shell: "#d9c7b4",
    spots: "#7c6f5c",
    fact: "꼬리 곤봉은 태어날 때부터 있던 것이 아니라 자라면서 만들어진 것으로 보여요.",
    sentence: { en: "Its armor is still soft.", ko: "갑옷이 아직 말랑해요." },
  },
  {
    id: "trex",
    name: "아기 티라노사우루스",
    en: "baby Tyrannosaurus",
    emoji: "🦖",
    shell: "#e2c3b0",
    spots: "#8c4a3a",
    fact: "어릴 때는 어른보다 날씬하고 다리가 길어서 재빨랐을 것으로 보여요.",
    sentence: { en: "The baby is small but quick.", ko: "아기는 작지만 재빨라요." },
  },
];
export const babyOf = (id: string) => BABIES.find((b) => b.id === id);

export type Care = { emoji: string; label: string; en: string; ko: string; done: string };
export const CARES: Care[] = [
  { emoji: "☀️", label: "햇볕 쬐기", en: "Keep the egg warm.", ko: "알을 따뜻하게 해 주세요.", done: "알이 따뜻해졌어요." },
  { emoji: "🍃", label: "잎 덮기", en: "Cover the egg with leaves.", ko: "알을 잎으로 덮어 주세요.", done: "폭신한 잎 이불을 덮었어요." },
  { emoji: "💧", label: "물 뿌리기", en: "Spray a little water.", ko: "물을 조금 뿌려 주세요.", done: "둥지가 촉촉해졌어요." },
  { emoji: "🤫", label: "조용히 하기", en: "Be quiet near the nest.", ko: "둥지 옆에서는 조용히 해 주세요.", done: "쉿! 알 속에서 톡톡 소리가 나요." },
  { emoji: "🔦", label: "불빛 비추기", en: "Shine a light on the egg.", ko: "알에 불빛을 비춰 주세요.", done: "알 속에 작은 그림자가 보여요." },
];
export const CARE_STEPS = 3;

const mod = 2147483647;
function dice(seed: number) {
  let s = Math.max(1, Math.floor(Math.abs(seed)) % mod);
  return () => {
    s = (s * 16807) % mod;
    return (s - 1) / (mod - 1);
  };
}
function shuffled<T>(list: readonly T[], rnd: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
const seedOf = (text: string) => [...text].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % mod, 7);

/** What the egg needs, in order. Each step has the right care and two others to choose from. */
export function careSteps(seed: number): { care: Care; choices: Care[] }[] {
  const rnd = dice(seed + 11);
  rnd();
  return shuffled(CARES, rnd)
    .slice(0, CARE_STEPS)
    .map((care) => ({ care, choices: shuffled([care, ...shuffled(CARES.filter((c) => c !== care), rnd).slice(0, 2)], rnd) }));
}

/** The egg of the day: one you have not hatched yet, if any is left. */
export function eggOf(date: string, hatched: readonly DinoId[]): Baby {
  const left = BABIES.filter((b) => !hatched.includes(b.id));
  const list = left.length ? left : BABIES;
  return list[seedOf(date) % list.length];
}

// ── footprints ───────────────────────────────────────────────────────────
export const TRACK_REWARD = 4;
export const TRACK_COMPLETE_REWARD = 15;
export const TRACKS_A_DAY = 5;

/** An oval pressed into the ground: middle, half sizes and turn. +y is where the animal is heading. */
export type Dent = { x: number; y: number; rx: number; ry: number; turn?: number };
export type Print = { id: DinoId; clue: string; why: string; size: number; stride: number; dents: Dent[] };

const toe = (deg: number, from: number, len: number, w: number): Dent => {
  const a = (deg * Math.PI) / 180;
  return { x: Math.sin(a) * (from + len / 2), y: Math.cos(a) * (from + len / 2), rx: w, ry: len / 2, turn: -a };
};

export const PRINTS: Print[] = [
  {
    id: "trex",
    clue: "아주 크고, 앞으로 뻗은 발가락 세 개 끝이 뾰족해요.",
    why: "육식 공룡은 발가락 세 개로 딛고, 날카로운 발톱 자국을 남겨요.",
    size: 0.62,
    stride: 2.1,
    dents: [{ x: 0, y: -0.15, rx: 0.3, ry: 0.34 }, toe(-34, 0.1, 0.8, 0.13), toe(0, 0.1, 1, 0.14), toe(34, 0.1, 0.8, 0.13)],
  },
  {
    id: "raptor",
    clue: "작고 날렵한데, 발가락 자국이 두 개뿐이에요.",
    why: "벨로시랩터 무리는 갈고리 발톱이 난 발가락을 들고 걸어서 두 개만 찍혀요.",
    size: 0.36,
    stride: 1.3,
    dents: [{ x: 0, y: -0.15, rx: 0.2, ry: 0.28 }, toe(-9, 0.12, 0.95, 0.12), toe(24, 0.12, 0.8, 0.12)],
  },
  {
    id: "brachio",
    clue: "엄청나게 크고 둥글어요. 앞에 초승달 모양 자국이 하나 더 있어요.",
    why: "목 긴 공룡은 둥근 뒷발 앞에 초승달 같은 앞발 자국이 남아요.",
    size: 0.72,
    stride: 2.3,
    dents: [
      { x: 0, y: -0.3, rx: 0.52, ry: 0.62 },
      { x: -0.26, y: 0.66, rx: 0.13, ry: 0.27, turn: -0.75 },
      { x: 0, y: 0.8, rx: 0.3, ry: 0.13 },
      { x: 0.26, y: 0.66, rx: 0.13, ry: 0.27, turn: 0.75 },
    ],
  },
  {
    id: "parasauro",
    clue: "발가락 세 개가 짧고 통통해요. 뾰족한 발톱 자국은 없어요.",
    why: "오리 부리 공룡의 발끝은 발굽처럼 뭉툭해서 클로버 잎 같은 자국이 나요.",
    size: 0.52,
    stride: 1.8,
    dents: [{ x: 0, y: -0.25, rx: 0.36, ry: 0.32 }, toe(-42, 0.1, 0.58, 0.22), toe(0, 0.1, 0.72, 0.24), toe(42, 0.1, 0.58, 0.22)],
  },
  {
    id: "therizino",
    clue: "길쭉한 발가락 네 개가 모두 앞을 향해요.",
    why: "테리지노사우루스 무리는 두 발로 걷는 친척들과 달리 발가락 네 개로 땅을 디뎠어요.",
    size: 0.56,
    stride: 1.8,
    dents: [{ x: 0, y: -0.2, rx: 0.34, ry: 0.32 }, toe(-42, 0.12, 0.66, 0.12), toe(-14, 0.12, 0.88, 0.13), toe(14, 0.12, 0.88, 0.13), toe(42, 0.12, 0.66, 0.12)],
  },
  {
    id: "triceratops",
    clue: "넓고 묵직한 발에 짧은 발가락 자국이 다섯 개 있어요.",
    why: "트리케라톱스의 앞발에는 짧은 발가락이 다섯 개 있어 무거운 머리를 받쳐 줬어요.",
    size: 0.52,
    stride: 1.6,
    dents: [{ x: 0, y: -0.15, rx: 0.5, ry: 0.42 }, ...[-68, -34, 0, 34, 68].map((d) => toe(d, 0.24, 0.34, 0.13))],
  },
];
export const printOf = (id: DinoId) => PRINTS.find((p) => p.id === id)!;

/** Open ground beside the lanes, with the way the tracks run. */
export const TRACK_SPOTS: { at: Vec2; yaw: number }[] = [
  { at: [320, -240], yaw: 0.6 },
  { at: [336, -212], yaw: 1.3 },
  { at: [361, -230], yaw: 2.4 },
  { at: [375, -224], yaw: 0.4 },
  { at: [392, -268], yaw: 2.9 },
  { at: [390, -295], yaw: 1.1 },
  { at: [404, -310], yaw: 2.6 },
  { at: [340, -303], yaw: 1.8 },
  { at: [303, -298], yaw: 2.2 },
  { at: [316, -324], yaw: 1.2 },
  { at: [352, -262], yaw: 1.5 },
  { at: [300, -263], yaw: 2.7 },
];

export type Track = { at: Vec2; yaw: number; maker: DinoId; choices: DinoId[] };
let cached: { date: string; tracks: Track[] } | null = null;
/** Today's footprints, the same for everyone. Each set was left by a different dinosaur. */
export function tracksOf(date: string): Track[] {
  if (cached?.date === date) return cached.tracks;
  const rnd = dice(seedOf(date));
  rnd();
  const spots = shuffled(TRACK_SPOTS, rnd).slice(0, TRACKS_A_DAY);
  const makers = shuffled(PRINTS, rnd);
  const tracks = spots.map((s, i): Track => {
    const maker = makers[i].id;
    const others = shuffled(PRINTS.filter((p) => p.id !== maker), rnd).slice(0, 2);
    return { ...s, maker, choices: shuffled([maker, ...others.map((p) => p.id)], rnd) };
  });
  cached = { date, tracks };
  return tracks;
}
