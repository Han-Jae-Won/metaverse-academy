import type { Spot } from "./world/types";
import { clearOfTransit, zoneOf } from "./world/map";
import { ASIA } from "./world/asia";
import { EUROPE } from "./world/europe";
import { AFRICA } from "./world/africa";
import { NAMERICA } from "./world/namerica";
import { SAMERICA } from "./world/samerica";
import { OCEANIA } from "./world/oceania";

export type Region = "asia" | "europe" | "africa" | "namerica" | "samerica" | "oceania";

export const REGIONS: { id: Region; name: string; emoji: string }[] = [
  { id: "asia", name: "아시아", emoji: "🌏" },
  { id: "europe", name: "유럽", emoji: "🏰" },
  { id: "africa", name: "아프리카", emoji: "🦁" },
  { id: "namerica", name: "북아메리카", emoji: "🌎" },
  { id: "samerica", name: "남아메리카", emoji: "🦜" },
  { id: "oceania", name: "오세아니아", emoji: "🐨" },
];

/** Ink colour of each continent's passport stamps. */
export const REGION_INK: Record<Region, string> = {
  asia: "#b3261e",
  europe: "#1d4e9e",
  africa: "#a04a08",
  namerica: "#6b2fa8",
  samerica: "#04704f",
  oceania: "#0b6b85",
};

export type Landmark = {
  id: string;
  region: Region;
  name: string;
  city: string;
  flag: string;
  emoji: string;
  pos: [number, number]; // x, z
  /** Label height above the ground. */
  height: number;
  facts: string[];
  phrases: { en: string; ko: string }[];
  /** Shape script for world-tour landmarks (components/scene/shapeKit.ts); the first 14 have hand-made models. */
  model?: string;
};

/** The 14 best-known places, with hand-made models. Each stands on the inner ring of its continent. Visiting stamps your travel passport. */
const CORE: Omit<Landmark, "pos">[] = [
  {
    id: "eiffel",
    region: "europe",
    height: 22,
    name: "에펠탑",
    city: "프랑스 파리",
    flag: "🇫🇷",
    emoji: "🗼",
    facts: ["1889년 파리 만국박람회 때 세워진 철탑이에요.", "높이는 약 330m, 계단은 1,600개가 넘어요."],
    phrases: [
      { en: "Excuse me, how do I get to the Eiffel Tower?", ko: "실례합니다, 에펠탑에 어떻게 가나요?" },
      { en: "Two tickets to the top, please.", ko: "꼭대기까지 표 두 장 주세요." },
      { en: "What a beautiful view!", ko: "경치가 정말 아름다워요!" },
    ],
  },
  {
    id: "liberty",
    region: "namerica",
    height: 15,
    name: "자유의 여신상",
    city: "미국 뉴욕",
    flag: "🇺🇸",
    emoji: "🗽",
    facts: ["프랑스가 미국 독립 100주년을 기념해 선물했어요.", "오른손에는 횃불, 왼손에는 독립선언서를 들고 있어요."],
    phrases: [
      { en: "Could you take a picture of us?", ko: "저희 사진 좀 찍어 주시겠어요?" },
      { en: "What time does the ferry leave?", ko: "배는 몇 시에 떠나요?" },
      { en: "Is there a gift shop here?", ko: "여기 기념품 가게가 있나요?" },
    ],
  },
  {
    id: "namsan",
    region: "asia",
    height: 19,
    name: "남산서울타워",
    city: "대한민국 서울",
    flag: "🇰🇷",
    emoji: "🗼",
    facts: ["서울 한가운데 남산 위에 서 있는 전망 타워예요.", "사랑의 자물쇠를 걸어 두는 곳으로 유명해요."],
    phrases: [
      { en: "Where can I buy a ticket?", ko: "표는 어디서 사나요?" },
      { en: "How long does the cable car take?", ko: "케이블카는 얼마나 걸려요?" },
      { en: "Can I see the whole city from here?", ko: "여기서 도시 전체가 보이나요?" },
    ],
  },
  {
    id: "pyramid",
    region: "africa",
    height: 9,
    name: "기자 피라미드",
    city: "이집트 기자",
    flag: "🇪🇬",
    emoji: "🔺",
    facts: ["4,500년도 더 전에 지어진 왕의 무덤이에요.", "가장 큰 쿠푸왕 피라미드는 돌 230만 개로 쌓았어요."],
    phrases: [
      { en: "How much is the entrance fee?", ko: "입장료가 얼마예요?" },
      { en: "Can I ride a camel here?", ko: "여기서 낙타를 탈 수 있나요?" },
      { en: "It's so hot today!", ko: "오늘 정말 덥네요!" },
    ],
  },
  {
    id: "bigben",
    region: "europe",
    height: 17,
    name: "빅벤",
    city: "영국 런던",
    flag: "🇬🇧",
    emoji: "🕰️",
    facts: ["빅벤은 원래 시계탑 안의 큰 종 이름이에요.", "탑의 정식 이름은 '엘리자베스 타워'예요."],
    phrases: [
      { en: "What time is it now?", ko: "지금 몇 시예요?" },
      { en: "Where is the nearest tube station?", ko: "가장 가까운 지하철역이 어디예요?" },
      { en: "Can I get a cup of tea, please?", ko: "차 한 잔 주시겠어요?" },
    ],
  },
  {
    id: "greatwall",
    region: "asia",
    height: 8,
    name: "만리장성",
    city: "중국 베이징",
    flag: "🇨🇳",
    emoji: "🧱",
    facts: ["북쪽 침입을 막으려고 2,000년 넘게 쌓고 고친 성벽이에요.", "모든 구간을 합치면 2만km가 넘어요."],
    phrases: [
      { en: "Which section is the least crowded?", ko: "어느 구간이 가장 덜 붐벼요?" },
      { en: "I need to take a break.", ko: "좀 쉬어야겠어요." },
      { en: "How far is it to the next tower?", ko: "다음 망루까지 얼마나 멀어요?" },
    ],
  },
  {
    id: "taj",
    region: "asia",
    height: 12,
    name: "타지마할",
    city: "인도 아그라",
    flag: "🇮🇳",
    emoji: "🕌",
    facts: ["황제 샤 자한이 세상을 떠난 왕비를 위해 지은 무덤이에요.", "하얀 대리석이라 시간에 따라 색이 달라 보여요."],
    phrases: [
      { en: "Do I need to take off my shoes?", ko: "신발을 벗어야 하나요?" },
      { en: "What time does it open?", ko: "몇 시에 문을 열어요?" },
      { en: "This is more beautiful than in pictures.", ko: "사진보다 더 아름다워요." },
    ],
  },
  {
    id: "fuji",
    region: "asia",
    height: 13,
    name: "후지산",
    city: "일본 시즈오카·야마나시",
    flag: "🇯🇵",
    emoji: "🗻",
    facts: ["높이 3,776m로 일본에서 가장 높은 산이에요.", "지금도 살아 있는 화산이에요."],
    phrases: [
      { en: "How long does it take to climb?", ko: "올라가는 데 얼마나 걸려요?" },
      { en: "Is it cold at the top?", ko: "꼭대기는 추워요?" },
      { en: "Let's watch the sunrise together.", ko: "같이 해돋이를 봐요." },
    ],
  },
  {
    id: "opera",
    region: "oceania",
    height: 9,
    name: "시드니 오페라 하우스",
    city: "호주 시드니",
    flag: "🇦🇺",
    emoji: "🎭",
    facts: ["바다 위 조개껍데기나 돛을 닮은 지붕으로 유명해요.", "지붕을 덮은 타일은 100만 장이 넘어요."],
    phrases: [
      { en: "Are there any tickets left for tonight?", ko: "오늘 밤 표가 남아 있나요?" },
      { en: "Where is my seat?", ko: "제 자리는 어디예요?" },
      { en: "The show was amazing!", ko: "공연이 정말 멋졌어요!" },
    ],
  },
  {
    id: "baobab",
    region: "africa",
    height: 9,
    name: "바오밥나무 거리",
    city: "마다가스카르 모론다바",
    flag: "🇲🇬",
    emoji: "🌳",
    facts: ["키 30m에 이르는 바오밥나무들이 길 양옆에 줄지어 서 있어요.", "어떤 나무는 나이가 800살이 넘어요."],
    phrases: [
      { en: "What a beautiful sunset!", ko: "노을이 정말 아름다워요!" },
      { en: "How old are these trees?", ko: "이 나무들은 몇 살이에요?" },
      { en: "Can you take me there by car?", ko: "차로 거기까지 데려다주실 수 있어요?" },
    ],
  },
  {
    id: "christ",
    region: "samerica",
    height: 14,
    name: "구세주 그리스도상",
    city: "브라질 리우데자네이루",
    flag: "🇧🇷",
    emoji: "⛰️",
    facts: ["코르코바두 언덕 위에서 두 팔을 벌리고 도시를 내려다봐요.", "팔을 벌린 너비가 약 28m예요."],
    phrases: [
      { en: "Is there a train to the top?", ko: "꼭대기까지 가는 기차가 있나요?" },
      { en: "Can you recommend a good beach?", ko: "좋은 해변 좀 추천해 주시겠어요?" },
      { en: "The city looks tiny from here!", ko: "여기서 보니 도시가 아주 작아 보여요!" },
    ],
  },
  {
    id: "machu",
    region: "samerica",
    height: 10,
    name: "마추픽추",
    city: "페루 쿠스코",
    flag: "🇵🇪",
    emoji: "🏔️",
    facts: ["해발 2,430m 산꼭대기에 잉카 사람들이 지은 '공중 도시'예요.", "1911년에 세상에 널리 알려졌어요."],
    phrases: [
      { en: "I feel a little dizzy.", ko: "머리가 조금 어지러워요." },
      { en: "Is this the right trail?", ko: "이 길이 맞나요?" },
      { en: "Look at the llamas!", ko: "저기 라마 좀 봐요!" },
    ],
  },
  {
    id: "chichen",
    region: "namerica",
    height: 9,
    name: "치첸이트사",
    city: "멕시코 유카탄",
    flag: "🇲🇽",
    emoji: "🛕",
    facts: ["마야 문명이 세운 계단식 피라미드 '엘 카스티요'가 있어요.", "네 면의 계단을 모두 더하면 365개, 1년의 날 수와 같아요."],
    phrases: [
      { en: "Can we climb the pyramid?", ko: "피라미드에 올라가도 되나요?" },
      { en: "Where can I buy some water?", ko: "물은 어디서 살 수 있어요?" },
      { en: "Who built this place?", ko: "이곳은 누가 지었어요?" },
    ],
  },
  {
    id: "colosseum",
    region: "europe",
    height: 8,
    name: "콜로세움",
    city: "이탈리아 로마",
    flag: "🇮🇹",
    emoji: "🏟️",
    facts: ["약 2,000년 전 로마 시대에 지은 원형 경기장이에요.", "5만 명이 넘는 관중이 들어갈 수 있었어요."],
    phrases: [
      { en: "Is there a guided tour in English?", ko: "영어로 하는 가이드 투어가 있나요?" },
      { en: "Where can I get gelato?", ko: "젤라토는 어디서 살 수 있어요?" },
      { en: "How old is this building?", ko: "이 건물은 얼마나 오래됐어요?" },
    ],
  },
];

/** Rings of plots around each continent's centre, as [radius, plots]. */
const RINGS: [number, number][] = [
  [30, 8],
  [56, 15],
  [82, 22],
];
export const LANDMARK_RADIUS = 5.5; // collision radius of the monument itself

/** Rings a continent has room for. Each has a road running through it. */
export function ringRoads(region: Region): number[] {
  return RINGS.map(([r]) => r).filter((r) => r + 14 < zoneOf(region).r);
}

/** Give every place of a continent a plot, best-known first, keeping runways, stations and rails clear. */
function placeRegion(region: Region, list: (Omit<Landmark, "pos">)[]): Landmark[] {
  const [cx, cz] = zoneOf(region).pos;
  const roads = ringRoads(region);
  const out: Landmark[] = [];
  RINGS.filter(([r]) => roads.includes(r)).forEach(([r, n], k) => {
    const free: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      const a = ((i + (k % 2 ? 0.5 : 0)) / n) * Math.PI * 2;
      const at = (d: number): [number, number] => [Math.round((cx + Math.sin(a) * d) * 10) / 10, Math.round((cz - Math.cos(a) * d) * 10) / 10];
      const [vx, vz] = at(r + LANDMARK_RADIUS + 4);
      if (clearOfTransit(...at(r), 6) && clearOfTransit(vx, vz, 1.5)) free.push(at(r));
    }
    // a ring that is not full is spread out evenly instead of bunching up on one side
    const take = Math.min(free.length, list.length - out.length);
    const from = out.length;
    for (let i = 0; i < take; i++) out.push({ ...list[from + i], pos: free[Math.floor((i * free.length) / take)] });
  });
  if (out.length < list.length) throw new Error(`No room for every landmark in ${region}`);
  return out;
}

const WORLD: Spot[] = [...EUROPE, ...ASIA, ...OCEANIA, ...SAMERICA, ...NAMERICA, ...AFRICA];
const PLACED = new Map(
  REGIONS.flatMap((g) => placeRegion(g.id, [...CORE.filter((l) => l.region === g.id), ...WORLD.filter((l) => l.region === g.id).map((l) => ({ ...l, height: 0 }))])).map((l) => [l.id, l]),
);
export const LANDMARKS: Landmark[] = [...CORE, ...WORLD].map((l) => PLACED.get(l.id)!);

export const LANDMARK_REWARD = 15;

/**
 * Direction (unit xz vector) from a landmark to where you stand to see it: from outside its ring,
 * looking back toward the middle of the island, so nothing blocks the view.
 */
export function viewDir(l: Landmark): [number, number] {
  const [cx, cz] = zoneOf(l.region).pos;
  const r = Math.hypot(l.pos[0] - cx, l.pos[1] - cz);
  return [(l.pos[0] - cx) / r, (l.pos[1] - cz) / r];
}

/** Where you stand to look at a landmark, just outside its footprint. */
export function viewPoint(l: Landmark): [number, number] {
  const [dx, dz] = viewDir(l);
  const d = LANDMARK_RADIUS + 4;
  return [l.pos[0] + dx * d, l.pos[1] + dz * d];
}
