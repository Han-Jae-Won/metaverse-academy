/**
 * Coral reef snorkeling: ten marine creatures swim in a calm lagoon.
 * Steer around the reef and press when close to observe each creature and hear its English sentence.
 * Pure rules and data, with no browser or Three.js dependencies, so they can be tested.
 */
export type ReefRarity = "common" | "uncommon" | "rare";
export type ReefModelKind =
  | "clownfish"
  | "turtle"
  | "seahorse"
  | "puffer"
  | "starfish"
  | "octopus"
  | "jellyfish"
  | "crab"
  | "manta"
  | "whaleshark";

export type ReefCreature = {
  id: ReefModelKind;
  name: string;
  en: string;
  emoji: string;
  rarity: ReefRarity;
  coins: number;
  color: string;
  accent: string;
  /** Home offset [x, z] inside the reef lagoon, orbit radius, swim speed, and height above the sea floor. */
  home: [number, number];
  roam: number;
  speed: number;
  depthY: number;
  sentence: { en: string; ko: string };
  fact: string;
};

export const LAGOON_R = 24;
export const OBSERVE_REACH = 4.4;
export const SNORKEL_SPEED = 6.8;
export const PAID_SNORKELS = 8;
export const FIRST_REEF_BONUS = 5;
export const REEF_BOOK_BONUS = 60;

export const REEF_RARITY_LABEL: Record<ReefRarity, { label: string; badge: string }> = {
  common: { label: "흔함", badge: "bg-sky-100 text-sky-800" },
  uncommon: { label: "반가움", badge: "bg-emerald-100 text-emerald-800" },
  rare: { label: "희귀", badge: "bg-amber-100 text-amber-900" },
};

export const REEF_CREATURES: ReefCreature[] = [
  {
    id: "clownfish",
    name: "흰동가리",
    en: "Clownfish",
    emoji: "🐠",
    rarity: "common",
    coins: 4,
    color: "#f97316",
    accent: "#fff7ed",
    home: [-5.5, -4.5],
    roam: 2.2,
    speed: 0.9,
    depthY: 0.9,
    sentence: { en: "The clownfish hides in a soft sea anemone.", ko: "흰동가리는 부드러운 말미잘 속에 숨어요." },
    fact: "몸의 미끌미끌한 막 덕분에 말미잘 촉수에 쏘이지 않아요.",
  },
  {
    id: "starfish",
    name: "불가사리",
    en: "Starfish",
    emoji: "⭐",
    rarity: "common",
    coins: 4,
    color: "#fb7185",
    accent: "#ffe4e6",
    home: [4.8, -3.2],
    roam: 0.4,
    speed: 0.2,
    depthY: 0.22,
    sentence: { en: "A bright starfish rests on the sandy floor.", ko: "고운 빛깔의 불가사리가 모래 바닥에서 쉬고 있어요." },
    fact: "팔 아래에 있는 수많은 작은 관발로 천천히 걸어 다녀요.",
  },
  {
    id: "crab",
    name: "꽃게",
    en: "Blue Crab",
    emoji: "🦀",
    rarity: "common",
    coins: 4,
    color: "#dc2626",
    accent: "#fed7aa",
    home: [-9.5, 4.2],
    roam: 1.8,
    speed: 0.75,
    depthY: 0.25,
    sentence: { en: "The crab walks sideways across the rocks.", ko: "꽃게가 바위 위를 옆으로 걸어가요." },
    fact: "관절이 옆으로 굽어 있어서 앞보다 옆으로 달리는 게 훨씬 빨라요.",
  },
  {
    id: "puffer",
    name: "복어",
    en: "Pufferfish",
    emoji: "🐡",
    rarity: "common",
    coins: 5,
    color: "#facc15",
    accent: "#fef9c3",
    home: [8.5, 4.5],
    roam: 2.6,
    speed: 0.65,
    depthY: 1.15,
    sentence: { en: "The pufferfish puffs up like a round balloon.", ko: "복어가 둥근 풍선처럼 몸을 부풀려요." },
    fact: "깜짝 놀라면 바닷물을 꿀꺽 삼켜 몸집을 두 배 넘게 키워요.",
  },
  {
    id: "seahorse",
    name: "해마",
    en: "Seahorse",
    emoji: "🦄",
    rarity: "uncommon",
    coins: 6,
    color: "#f59e0b",
    accent: "#fde68a",
    home: [-2.5, -12.5],
    roam: 1.5,
    speed: 0.55,
    depthY: 1.0,
    sentence: { en: "The little seahorse holds onto coral with its tail.", ko: "작은 해마가 꼬리로 산호를 붙잡고 있어요." },
    fact: "물살에 떠내려가지 않도록 둥글게 말리는 꼬리로 해초나 산호를 감싸요.",
  },
  {
    id: "jellyfish",
    name: "해파리",
    en: "Jellyfish",
    emoji: "🪼",
    rarity: "uncommon",
    coins: 6,
    color: "#c084fc",
    accent: "#f3e8ff",
    home: [12.5, -8.5],
    roam: 2.4,
    speed: 0.45,
    depthY: 1.55,
    sentence: { en: "A glowing jellyfish drifts gently with the tide.", ko: "빛나는 해파리가 물결을 따라 부드럽게 떠다녀요." },
    fact: "몸의 95퍼센트 이상이 물로 이루어져 우산처럼 오므렸다 펴며 나아가요.",
  },
  {
    id: "octopus",
    name: "문어",
    en: "Octopus",
    emoji: "🐙",
    rarity: "uncommon",
    coins: 7,
    color: "#e11d48",
    accent: "#fecdd3",
    home: [-13.5, -7.5],
    roam: 2.0,
    speed: 0.6,
    depthY: 0.42,
    sentence: { en: "The clever octopus has eight long arms.", ko: "영리한 문어는 긴 다리가 여덟 개예요." },
    fact: "주변 바위나 산호와 똑같은 색으로 순식간에 몸 빛깔을 바꿀 수 있어요.",
  },
  {
    id: "turtle",
    name: "바다거북",
    en: "Sea Turtle",
    emoji: "🐢",
    rarity: "uncommon",
    coins: 8,
    color: "#16a34a",
    accent: "#bbf7d0",
    home: [1.5, 11.5],
    roam: 4.5,
    speed: 0.55,
    depthY: 1.35,
    sentence: { en: "A sea turtle glides slowly over the reef.", ko: "바다거북이 산호초 위를 천천히 헤엄쳐요." },
    fact: "넓은 앞다리를 날개처럼 저어 먼 바다를 여행하고 숨을 쉬러 물 위로 올라와요.",
  },
  {
    id: "manta",
    name: "만타가오리",
    en: "Manta Ray",
    emoji: "🦅",
    rarity: "rare",
    coins: 12,
    color: "#334155",
    accent: "#e2e8f0",
    home: [14.5, 11.5],
    roam: 5.2,
    speed: 0.65,
    depthY: 1.8,
    sentence: { en: "A giant manta ray flies through the water like a bird.", ko: "커다란 만타가오리가 새처럼 물속을 날아가요." },
    fact: "양쪽 지느러미를 펼치면 자동차보다 넓지만 성격은 아주 온순해요.",
  },
  {
    id: "whaleshark",
    name: "고래상어",
    en: "Whale Shark",
    emoji: "🦈",
    rarity: "rare",
    coins: 15,
    color: "#1d4ed8",
    accent: "#dbeafe",
    home: [-12.5, 13.5],
    roam: 5.6,
    speed: 0.45,
    depthY: 2.05,
    sentence: { en: "The gentle whale shark is covered in white spots.", ko: "온순한 고래상어는 몸에 흰 점무늬가 가득해요." },
    fact: "바다에서 가장 큰 물고기지만 작은 플랑크톤만 걸러 먹는 순한 친구예요.",
  },
];

export type SnorkelSwimmer = {
  x: number;
  z: number;
  yaw: number;
  speed: number;
  t: number;
  /** Optional target [x, z] when the learner taps a creature chip to swim toward it. */
  goalCreature: ReefModelKind | null;
};

export const newSnorkel = (): SnorkelSwimmer => ({ x: 0, z: 4, yaw: Math.PI, speed: 0, t: 0, goalCreature: null });

/** Position and heading of a reef creature at elapsed time `t` (in local lagoon coordinates). */
export function creatureAt(c: ReefCreature, t: number, index = 0): { x: number; y: number; z: number; yaw: number } {
  const phase = t * c.speed + index * 1.37;
  const dir = index % 2 === 0 ? 1 : -1;
  const a = phase * dir * 0.55;
  const x = c.home[0] + Math.cos(a) * c.roam;
  const z = c.home[1] + Math.sin(a) * c.roam;
  const y = c.depthY + Math.sin(t * 1.6 + index) * (c.roam < 0.6 ? 0.03 : 0.14);
  const yaw = Math.atan2(-Math.sin(a) * dir, Math.cos(a) * dir);
  return { x, y, z, yaw };
}

/** Advance the snorkeler one step inside the circular coral lagoon. */
export function stepSnorkel(s: SnorkelSwimmer, moveX: number, moveZ: number, dt: number) {
  s.t += dt;
  let dx = moveX;
  let dz = moveZ;
  if (Math.hypot(dx, dz) > 0.05) {
    s.goalCreature = null;
  } else if (s.goalCreature) {
    const idx = REEF_CREATURES.findIndex((c) => c.id === s.goalCreature);
    if (idx >= 0) {
      const target = creatureAt(REEF_CREATURES[idx], s.t, idx);
      const tx = target.x - s.x;
      const tz = target.z - s.z;
      const dist = Math.hypot(tx, tz);
      if (dist < OBSERVE_REACH * 0.58) {
        s.goalCreature = null;
      } else {
        dx = tx / dist;
        dz = tz / dist;
      }
    }
  }
  const len = Math.hypot(dx, dz);
  if (len > 0.05) {
    const ux = dx / Math.max(1, len);
    const uz = dz / Math.max(1, len);
    const mag = Math.min(1, len);
    s.x += ux * SNORKEL_SPEED * mag * dt;
    s.z += uz * SNORKEL_SPEED * mag * dt;
    const d = Math.hypot(s.x, s.z);
    if (d > LAGOON_R) {
      s.x = (s.x / d) * LAGOON_R;
      s.z = (s.z / d) * LAGOON_R;
    }
    const want = Math.atan2(ux, uz);
    const diff = Math.atan2(Math.sin(want - s.yaw), Math.cos(want - s.yaw));
    s.yaw += diff * Math.min(1, dt * 10);
    s.speed += (mag - s.speed) * Math.min(1, dt * 8);
  } else {
    s.speed += (0 - s.speed) * Math.min(1, dt * 8);
  }
}

/** Closest creature to the snorkeler right now, and its distance. */
export function nearestCreature(s: Pick<SnorkelSwimmer, "x" | "z" | "t">): { creature: ReefCreature; dist: number } {
  let best = REEF_CREATURES[0];
  let bestD = Infinity;
  REEF_CREATURES.forEach((c, i) => {
    const p = creatureAt(c, s.t, i);
    const d = Math.hypot(p.x - s.x, p.z - s.z);
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  });
  return { creature: best, dist: bestD };
}

export const reefBookCount = (reef: Record<string, number>) => REEF_CREATURES.filter((c) => (reef[c.id] ?? 0) > 0).length;
