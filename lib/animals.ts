export type AnimalKind = "lion" | "elephant" | "giraffe" | "panda" | "penguin" | "monkey" | "zebra" | "rabbit" | "bear" | "flamingo";

export type Animal = {
  id: AnimalKind;
  name: string;
  en: string;
  emoji: string;
  /** Centre of the pen (x, z). */
  pen: [number, number];
  facts: string[];
  sentences: { en: string; ko: string }[];
};

export const PEN_RADIUS = 3.6;
export const ANIMAL_REWARD = 5;
export const ZOO_COMPLETE_REWARD = 30;

export const ANIMALS: Animal[] = [
  {
    id: "lion",
    name: "사자",
    en: "lion",
    emoji: "🦁",
    pen: [0, -18],
    facts: ["수사자의 갈기는 나이가 들수록 짙어져요.", "사자의 울음소리는 8km 밖에서도 들려요."],
    sentences: [
      { en: "The lion is the king of the jungle.", ko: "사자는 밀림의 왕이에요." },
      { en: "Lions sleep about twenty hours a day.", ko: "사자는 하루에 약 20시간을 자요." },
    ],
  },
  {
    id: "elephant",
    name: "코끼리",
    en: "elephant",
    emoji: "🐘",
    pen: [0, -30],
    facts: ["코끼리 코에는 근육이 4만 개나 있어요.", "땅에 사는 동물 중에서 가장 커요."],
    sentences: [
      { en: "An elephant has a long trunk.", ko: "코끼리는 긴 코를 가지고 있어요." },
      { en: "Elephants never forget.", ko: "코끼리는 절대 잊지 않아요(기억력이 좋아요)." },
    ],
  },
  {
    id: "giraffe",
    name: "기린",
    en: "giraffe",
    emoji: "🦒",
    pen: [30, 0],
    facts: ["키가 5m가 넘어 세상에서 가장 키 큰 동물이에요.", "목이 길어도 목뼈 개수는 사람과 같은 7개예요."],
    sentences: [
      { en: "The giraffe is eating leaves.", ko: "기린이 나뭇잎을 먹고 있어요." },
      { en: "How tall is that giraffe?", ko: "저 기린은 키가 얼마나 돼요?" },
    ],
  },
  {
    id: "panda",
    name: "판다",
    en: "panda",
    emoji: "🐼",
    pen: [-30, 0],
    facts: ["하루에 12시간 넘게 대나무를 먹어요.", "갓 태어난 아기 판다는 100g 정도로 아주 작아요."],
    sentences: [
      { en: "The panda loves bamboo.", ko: "판다는 대나무를 정말 좋아해요." },
      { en: "Look at the baby panda!", ko: "아기 판다 좀 보세요!" },
    ],
  },
  {
    id: "penguin",
    name: "펭귄",
    en: "penguin",
    emoji: "🐧",
    pen: [13.8, -19.7],
    facts: ["날지는 못하지만 물속에서는 시속 30km 넘게 헤엄쳐요.", "황제펭귄 아빠는 발 위에 알을 올려 품어요."],
    sentences: [
      { en: "Penguins can't fly, but they can swim.", ko: "펭귄은 날 수 없지만 헤엄칠 수 있어요." },
      { en: "It's cold here, like Antarctica!", ko: "여기 남극처럼 추워요!" },
    ],
  },
  {
    id: "monkey",
    name: "원숭이",
    en: "monkey",
    emoji: "🐒",
    pen: [-13.8, -19.7],
    facts: ["꼬리를 손처럼 써서 나뭇가지에 매달리는 원숭이도 있어요.", "서로 털을 골라 주며 친해져요."],
    sentences: [
      { en: "The monkey is climbing the tree.", ko: "원숭이가 나무를 타고 있어요." },
      { en: "Don't feed the monkeys, please.", ko: "원숭이에게 먹이를 주지 마세요." },
    ],
  },
  {
    id: "zebra",
    name: "얼룩말",
    en: "zebra",
    emoji: "🦓",
    pen: [15, 26],
    facts: ["얼룩무늬는 사람의 지문처럼 모두 달라요.", "무늬 덕분에 벌레가 덜 달라붙어요."],
    sentences: [
      { en: "Zebras have black and white stripes.", ko: "얼룩말은 검은색과 흰색 줄무늬가 있어요." },
      { en: "The zebra runs very fast.", ko: "얼룩말은 아주 빨리 달려요." },
    ],
  },
  {
    id: "rabbit",
    name: "토끼",
    en: "rabbit",
    emoji: "🐰",
    pen: [-15, 26],
    facts: ["긴 귀로 열을 식히고 먼 소리도 들어요.", "기분이 좋으면 공중에서 몸을 비틀며 뛰어요."],
    sentences: [
      { en: "The rabbit has long ears.", ko: "토끼는 귀가 길어요." },
      { en: "Can I pet the rabbit?", ko: "토끼를 쓰다듬어도 돼요?" },
    ],
  },
  {
    id: "bear",
    name: "곰",
    en: "bear",
    emoji: "🐻",
    pen: [7, 38],
    facts: ["겨울에는 굴에서 몇 달 동안 겨울잠을 자요.", "냄새를 맡는 능력이 개보다 뛰어나요."],
    sentences: [
      { en: "Bears sleep all winter.", ko: "곰은 겨울 내내 잠을 자요." },
      { en: "The bear is catching a fish.", ko: "곰이 물고기를 잡고 있어요." },
    ],
  },
  {
    id: "flamingo",
    name: "플라밍고",
    en: "flamingo",
    emoji: "🦩",
    pen: [-7, 38],
    facts: ["분홍색은 먹이인 새우와 조류의 색소 때문이에요.", "한 다리로 서서 잠을 자기도 해요."],
    sentences: [
      { en: "The flamingo is standing on one leg.", ko: "플라밍고가 한 다리로 서 있어요." },
      { en: "Why is the flamingo pink?", ko: "플라밍고는 왜 분홍색이에요?" },
    ],
  },
];

/** Where you stand to look into a pen: on the side facing the plaza. */
export function penViewPoint(a: Animal): [number, number] {
  const d = Math.hypot(a.pen[0], a.pen[1]);
  const k = (PEN_RADIUS + 2) / d;
  return [a.pen[0] - a.pen[0] * k, a.pen[1] - a.pen[1] * k];
}

/** Unit vector from the pen toward its viewpoint (camera sits further along it). */
export function penViewDir(a: Animal): [number, number] {
  const d = Math.hypot(a.pen[0], a.pen[1]);
  return [-a.pen[0] / d, -a.pen[1] / d];
}
