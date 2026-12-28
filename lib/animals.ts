export type AnimalKind = "lion" | "elephant" | "giraffe" | "panda" | "penguin" | "monkey" | "zebra" | "rabbit" | "bear" | "flamingo" | "tiger" | "hippo" | "kangaroo" | "koala" | "crocodile" | "seal" | "cheetah" | "rhino" | "gorilla" | "wolf";

/** Part of the zoo guide the animal is listed in. */
export type Habitat = "savanna" | "forest" | "water";
export const HABITATS: { id: Habitat; name: string; emoji: string }[] = [
  { id: "savanna", name: "넓은 초원", emoji: "🌾" },
  { id: "forest", name: "숲", emoji: "🌲" },
  { id: "water", name: "물가와 바다", emoji: "🌊" },
];

export type Animal = {
  id: AnimalKind;
  name: string;
  en: string;
  emoji: string;
  /** Centre of the pen (x, z). */
  pen: [number, number];
  /** How far to the side the camera stands; less where a lamp would be in the way. */
  side?: number;
  habitat: Habitat;
  /** Where it lives in the wild. */
  home: string;
  /** What you hear: in Korean, in English, and a sentence with the English verb for it. */
  sound: { ko: string; en: string; line: string; lineKo: string };
  /** English has a word of its own for most baby animals. */
  baby: { en: string; ko: string };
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
    side: 2.2,
    habitat: "savanna",
    home: "아프리카의 초원과 인도 기르 숲",
    sound: { ko: "어흥!", en: "Roar!", line: "Lions roar.", lineKo: "사자는 으르렁거려요." },
    baby: { en: "cub", ko: "아기 사자" },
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
    habitat: "savanna",
    home: "아프리카와 아시아의 초원과 숲",
    sound: { ko: "뿌우!", en: "Pawoo!", line: "Elephants trumpet.", lineKo: "코끼리는 나팔 같은 소리를 내요." },
    baby: { en: "calf", ko: "아기 코끼리" },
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
    habitat: "savanna",
    home: "아프리카의 초원",
    sound: { ko: "흐음~", en: "Hmm!", line: "Giraffes hum.", lineKo: "기린은 낮게 흥얼거리는 소리를 내요." },
    baby: { en: "calf", ko: "아기 기린" },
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
    habitat: "forest",
    home: "중국의 높은 산 대나무 숲",
    sound: { ko: "매애~", en: "Baa!", line: "Pandas bleat like lambs.", lineKo: "판다는 새끼 양처럼 울어요." },
    baby: { en: "cub", ko: "아기 판다" },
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
    habitat: "water",
    home: "남극과 남반구의 바닷가",
    sound: { ko: "꽈악!", en: "Squawk!", line: "Penguins squawk.", lineKo: "펭귄은 꽥꽥 울어요." },
    baby: { en: "chick", ko: "아기 펭귄" },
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
    habitat: "forest",
    home: "아시아, 아프리카, 아메리카의 더운 숲",
    sound: { ko: "우끼끼!", en: "Ooh-ooh, ah-ah!", line: "Monkeys chatter.", lineKo: "원숭이는 재잘재잘 소리를 내요." },
    baby: { en: "infant", ko: "아기 원숭이" },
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
    habitat: "savanna",
    home: "아프리카의 초원",
    sound: { ko: "컹컹!", en: "Kwa-ha!", line: "Zebras bark.", lineKo: "얼룩말은 개처럼 짖는 소리를 내요." },
    baby: { en: "foal", ko: "아기 얼룩말" },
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
    habitat: "forest",
    home: "세계 여러 곳의 풀밭과 숲 가장자리",
    sound: { ko: "쿵쿵!", en: "Thump!", line: "Rabbits thump their feet.", lineKo: "토끼는 발로 땅을 쿵쿵 굴러요." },
    baby: { en: "kit", ko: "아기 토끼" },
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
    habitat: "forest",
    home: "북아메리카, 유럽, 아시아의 숲",
    sound: { ko: "크르릉!", en: "Grrr!", line: "Bears growl.", lineKo: "곰은 크르릉거려요." },
    baby: { en: "cub", ko: "아기 곰" },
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
    habitat: "water",
    home: "따뜻한 곳의 얕은 호수와 바닷가",
    sound: { ko: "끼룩!", en: "Honk!", line: "Flamingos honk.", lineKo: "플라밍고는 끼룩끼룩 울어요." },
    baby: { en: "chick", ko: "아기 플라밍고" },
    facts: ["분홍색은 먹이인 새우와 조류의 색소 때문이에요.", "한 다리로 서서 잠을 자기도 해요."],
    sentences: [
      { en: "The flamingo is standing on one leg.", ko: "플라밍고가 한 다리로 서 있어요." },
      { en: "Why is the flamingo pink?", ko: "플라밍고는 왜 분홍색이에요?" },
    ],
  },
  {
    id: "tiger",
    name: "호랑이",
    en: "tiger",
    emoji: "🐯",
    pen: [35, -12],
    habitat: "forest",
    home: "아시아의 숲",
    sound: { ko: "어흥!", en: "Grrr!", line: "Tigers growl.", lineKo: "호랑이는 으르렁거려요." },
    baby: { en: "cub", ko: "아기 호랑이" },
    facts: ["줄무늬는 털뿐 아니라 피부에도 있어요.", "고양잇과 동물 가운데 가장 크고, 헤엄도 잘 쳐요."],
    sentences: [
      { en: "Tigers are good swimmers.", ko: "호랑이는 헤엄을 잘 쳐요." },
      { en: "The tiger is hiding in the grass.", ko: "호랑이가 풀숲에 숨어 있어요." },
    ],
  },
  {
    id: "hippo",
    name: "하마",
    en: "hippo",
    emoji: "🦛",
    pen: [13, -36],
    habitat: "water",
    home: "아프리카의 강과 호수",
    sound: { ko: "푸르르!", en: "Grunt!", line: "Hippos grunt.", lineKo: "하마는 꿀꿀거리는 소리를 내요." },
    baby: { en: "calf", ko: "아기 하마" },
    facts: ["피부에서 붉은 물 같은 것이 나와 햇볕을 막아 줘요.", "낮에는 물속에서 쉬고 밤에 나와 풀을 뜯어요."],
    sentences: [
      { en: "The hippo is resting in the water.", ko: "하마가 물속에서 쉬고 있어요." },
      { en: "What a big mouth!", ko: "입이 정말 크네요!" },
    ],
  },
  {
    id: "kangaroo",
    name: "캥거루",
    en: "kangaroo",
    emoji: "🦘",
    pen: [17, 36],
    habitat: "savanna",
    home: "오스트레일리아의 초원",
    sound: { ko: "쿵!", en: "Thump!", line: "Kangaroos thump the ground.", lineKo: "캥거루는 땅을 쿵 굴러요." },
    baby: { en: "joey", ko: "아기 캥거루" },
    facts: ["천천히 움직일 때는 꼬리를 다리처럼 써요.", "갓 태어난 새끼는 젤리 한 알만큼 작아서 엄마 주머니에서 자라요."],
    sentences: [
      { en: "The baby is in the pouch.", ko: "아기가 주머니 안에 있어요." },
      { en: "Kangaroos can jump very far.", ko: "캥거루는 아주 멀리 뛸 수 있어요." },
    ],
  },
  {
    id: "koala",
    name: "코알라",
    en: "koala",
    emoji: "🐨",
    pen: [-18, -34],
    habitat: "forest",
    home: "오스트레일리아의 유칼립투스 숲",
    sound: { ko: "그르렁!", en: "Bellow!", line: "Koalas bellow.", lineKo: "코알라는 낮고 크게 울어요." },
    baby: { en: "joey", ko: "아기 코알라" },
    facts: ["하루에 20시간 가까이 자기도 해요.", "사람과 아주 비슷한 지문이 있어요."],
    sentences: [
      { en: "The koala is sleeping in the tree.", ko: "코알라가 나무에서 자고 있어요." },
      { en: "Shh! Don't wake the koala.", ko: "쉿! 코알라를 깨우지 마세요." },
    ],
  },
  {
    id: "crocodile",
    name: "악어",
    en: "crocodile",
    emoji: "🐊",
    pen: [-55, 12],
    habitat: "water",
    home: "더운 지방의 강과 늪",
    sound: { ko: "쉬익!", en: "Hiss!", line: "Crocodiles hiss.", lineKo: "악어는 쉬익 소리를 내요." },
    baby: { en: "hatchling", ko: "아기 악어" },
    facts: ["이빨이 빠져도 새 이빨이 계속 나요.", "어미는 알에서 깬 새끼를 입에 살살 물어 물가로 옮겨요."],
    sentences: [
      { en: "The crocodile has sharp teeth.", ko: "악어는 이빨이 날카로워요." },
      { en: "In a while, crocodile!", ko: "이따 봐, 악어야! (헤어질 때 하는 말장난이에요)" },
    ],
  },
  {
    id: "seal",
    name: "물범",
    en: "seal",
    emoji: "🦭",
    pen: [-17, 36],
    habitat: "water",
    home: "차가운 바다와 얼음 위",
    sound: { ko: "컹컹!", en: "Arf! Arf!", line: "Seals bark.", lineKo: "물범은 컹컹 짖어요." },
    baby: { en: "pup", ko: "아기 물범" },
    facts: ["두꺼운 지방 덕분에 차가운 물에서도 따뜻해요.", "수염으로 물의 흔들림을 느껴 물고기를 찾아요."],
    sentences: [
      { en: "The seal is lying on the ice.", ko: "물범이 얼음 위에 누워 있어요." },
      { en: "Seals can hold their breath for a long time.", ko: "물범은 숨을 오래 참을 수 있어요." },
    ],
  },
  {
    id: "cheetah",
    name: "치타",
    en: "cheetah",
    emoji: "🐆",
    pen: [38, 10],
    habitat: "savanna",
    home: "아프리카의 초원과 이란",
    sound: { ko: "짹!", en: "Chirp!", line: "Cheetahs chirp like birds.", lineKo: "치타는 새처럼 짹짹거려요." },
    baby: { en: "cub", ko: "아기 치타" },
    facts: ["땅에서 가장 빠른 동물이에요. 시속 100km 안팎으로 달려요.", "사자처럼 크게 으르렁거리지 못하고, 새소리처럼 짹짹거려요."],
    sentences: [
      { en: "The cheetah is the fastest land animal.", ko: "치타는 땅에서 가장 빠른 동물이에요." },
      { en: "Look at all the spots!", ko: "저 많은 점무늬 좀 보세요!" },
    ],
  },
  {
    id: "rhino",
    name: "코뿔소",
    en: "rhino",
    emoji: "🦏",
    pen: [27, 18],
    habitat: "savanna",
    home: "아프리카와 아시아의 초원과 숲",
    sound: { ko: "푸르릉!", en: "Snort!", line: "Rhinos snort.", lineKo: "코뿔소는 콧김을 내뿜어요." },
    baby: { en: "calf", ko: "아기 코뿔소" },
    facts: ["뿔은 뼈가 아니라 손톱과 같은 물질로 되어 있어요.", "흰코뿔소는 넓적한 입술로 풀을 잔디 깎듯 뜯어 먹어요."],
    sentences: [
      { en: "The rhino has two horns on its nose.", ko: "코뿔소는 코에 뿔이 두 개 있어요." },
      { en: "We must protect rhinos.", ko: "우리는 코뿔소를 지켜야 해요." },
    ],
  },
  {
    id: "gorilla",
    name: "고릴라",
    en: "gorilla",
    emoji: "🦍",
    pen: [-31, -21],
    habitat: "forest",
    home: "아프리카 한가운데의 숲",
    sound: { ko: "둥둥둥!", en: "Thump, thump!", line: "Gorillas beat their chests.", lineKo: "고릴라는 가슴을 둥둥 두드려요." },
    baby: { en: "infant", ko: "아기 고릴라" },
    facts: ["코의 주름 무늬가 저마다 달라서 사람의 지문처럼 구별할 수 있어요.", "가지와 잎을 모아 잠자리를 만들어 자요."],
    sentences: [
      { en: "The gorilla is strong but gentle.", ko: "고릴라는 힘이 세지만 온순해요." },
      { en: "It is sitting and eating leaves.", ko: "앉아서 나뭇잎을 먹고 있어요." },
    ],
  },
  {
    id: "wolf",
    name: "늑대",
    en: "wolf",
    emoji: "🐺",
    pen: [-37, 12],
    habitat: "forest",
    home: "북아메리카, 유럽, 아시아의 숲과 벌판",
    sound: { ko: "아우~!", en: "Awoo!", line: "Wolves howl.", lineKo: "늑대는 길게 울부짖어요." },
    baby: { en: "pup", ko: "아기 늑대" },
    facts: ["울음소리는 16km 떨어진 곳에서도 들릴 때가 있어요.", "엄마, 아빠와 새끼들이 한 무리를 이루어 함께 살아요."],
    sentences: [
      { en: "Wolves live in packs.", ko: "늑대는 무리를 지어 살아요." },
      { en: "Can you hear the wolf howling?", ko: "늑대가 우는 소리가 들려요?" },
    ],
  },
];
export const animalOf = (id: string) => ANIMALS.find((a) => a.id === id);

/** Where you stand to look into a pen: on the side facing the plaza. */
export function penViewPoint(a: Animal): [number, number] {
  const d = Math.hypot(a.pen[0], a.pen[1]);
  const k = (PEN_RADIUS + 2) / d;
  return [a.pen[0] - a.pen[0] * k, a.pen[1] - a.pen[1] * k];
}

/** Where the camera stands while you look into a pen: behind you and off to one side, so you do not hide the animal. */
export function penCamera(a: Animal): [number, number] {
  const [vx, vz] = penViewPoint(a);
  const d = Math.hypot(a.pen[0], a.pen[1]);
  const [fx, fz] = [-a.pen[0] / d, -a.pen[1] / d];
  const side = a.side ?? 4.4;
  return [vx + fx * 5.6 + fz * side, vz + fz * 5.6 - fx * side];
}
