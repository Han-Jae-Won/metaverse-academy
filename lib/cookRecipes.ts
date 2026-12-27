/**
 * The cooking class: twelve dishes from around the world, and how an answer is judged.
 * Every recipe is also printed in the cookbook for real kitchens, so amounts, times and heat must be right.
 * No React and no stores here, so `npm test` can check every dish.
 */
export type Verdict = { ok: boolean; say: string };

const f = (emoji: string, ko: string, en: string) => ({ emoji, ko, en });
export const FOODS = {
  bread: f("🍞", "식빵", "bread"),
  lettuce: f("🥬", "양상추", "lettuce"),
  tomato: f("🍅", "토마토", "tomatoes"),
  cheese: f("🧀", "치즈", "cheese"),
  ham: f("🥓", "햄", "ham"),
  cucumber: f("🥒", "오이", "cucumber"),
  olive: f("🫒", "올리브", "olives"),
  onion: f("🧅", "양파", "an onion"),
  shrimp: f("🦐", "새우", "shrimp"),
  carrot: f("🥕", "당근", "a carrot"),
  ricepaper: f("⚪", "라이스페이퍼", "rice paper"),
  rice: f("🍚", "밥", "rice"),
  seaweed: f("⬛", "김", "seaweed"),
  tuna: f("🥫", "참치 캔", "canned tuna"),
  egg: f("🥚", "달걀", "eggs"),
  milk: f("🥛", "우유", "milk"),
  flour: f("🌾", "밀가루", "flour"),
  butter: f("🧈", "버터", "butter"),
  scallion: f("🌱", "대파", "green onions"),
  tortilla: f("🫓", "토르티야", "tortillas"),
  beef: f("🥩", "소고기", "beef"),
  spinach: f("🍃", "시금치", "spinach"),
  ricecake: f("🍥", "떡국 떡", "sliced rice cakes"),
  garlic: f("🧄", "마늘", "garlic"),
  pasta: f("🍝", "스파게티 면", "spaghetti"),
  potato: f("🥔", "감자", "potatoes"),
  chicken: f("🍗", "닭고기", "chicken"),
  curry: f("🟡", "카레 가루", "curry powder"),
  mushroom: f("🍄", "버섯", "mushrooms"),
  strawberry: f("🍓", "딸기", "strawberries"),
  banana: f("🍌", "바나나", "bananas"),
  chocolate: f("🍫", "초콜릿", "chocolate"),
  icecream: f("🍨", "아이스크림", "ice cream"),
  watermelon: f("🍉", "수박", "watermelon"),
} satisfies Record<string, { emoji: string; ko: string; en: string }>;
export type FoodId = keyof typeof FOODS;

export type Heat = "low" | "mid" | "high";
export const HEATS: { id: Heat; ko: string; en: string }[] = [
  { id: "low", ko: "약한 불", en: "low" },
  { id: "mid", ko: "중간 불", en: "medium" },
  { id: "high", ko: "센 불", en: "high" },
];
export type Tool = "tsp" | "tbsp" | "cup";
export const TOOLS: Record<Tool, { ko: string; en: string; ml: number }> = {
  tsp: { ko: "작은술", en: "teaspoon", ml: 5 },
  tbsp: { ko: "큰술", en: "tablespoon", ml: 15 },
  cup: { ko: "컵", en: "cup", ml: 200 },
};

export type Act =
  /** Handwork that cannot go wrong: tap until it is done. */
  | { kind: "tap"; look: "wash" | "chop" | "stir" | "roll"; verb: string; food: FoodId; n: number }
  /** Scoop the right amount with the right spoon. */
  | { kind: "measure"; what: string; tool: Tool; n: number }
  | { kind: "heat"; right: Heat; miss: Partial<Record<Heat, string>> }
  /** Let time pass, `step` at a time, and take it off while it looks right. looks[0] is how it starts. */
  | { kind: "wait"; vessel: "pan" | "pot"; step: number; unit: string; looks: { say: string; color: string }[]; good: [number, number]; early: string; late: string; done: string }
  | { kind: "order"; items: { emoji: string; ko: string }[]; why: string }
  | { kind: "choose"; q: string; options: string[]; right: number; why: string };
export type Step = { ko: string; en: string; act: Act };

export type LevelId = 1 | 2 | 3;
export const LEVELS: { id: LevelId; name: string; line: string }[] = [
  { id: 1, name: "불 없이 뚝딱", line: "칼과 손만 있으면 돼요" },
  { id: 2, name: "프라이팬 요리", line: "불의 세기를 배워요" },
  { id: 3, name: "냄비 요리", line: "끓이는 시간을 배워요" },
];

export type Recipe = {
  id: string;
  emoji: string;
  name: string;
  en: string;
  country: string;
  level: LevelId;
  minutes: number;
  serves: number;
  /** What to buy, and things on the shelf that do not belong. */
  list: FoodId[];
  extra: FoodId[];
  steps: Step[];
  taste: { q: string; options: string[]; right: number; why: string };
  say: { en: string; ko: string };
  /** Amounts for a real kitchen. */
  amounts: [string, string][];
  tip: string;
  /** Common allergens in it. */
  allergens: string[];
};

export const RECIPES: Recipe[] = [
  {
    id: "sandwich", emoji: "🥪", name: "샌드위치", en: "a sandwich", country: "영국", level: 1, minutes: 10, serves: 1,
    list: ["bread", "lettuce", "tomato", "ham", "cheese"],
    extra: ["icecream", "shrimp", "potato"],
    steps: [
      { ko: "양상추와 토마토를 흐르는 물에 씻고 물기를 닦아요.", en: "Wash the lettuce and tomato.", act: { kind: "tap", look: "wash", verb: "씻기", food: "lettuce", n: 4 } },
      { ko: "토마토를 얇게 썰어요.", en: "Slice the tomato.", act: { kind: "tap", look: "chop", verb: "썰기", food: "tomato", n: 5 } },
      { ko: "빵 두 장의 안쪽에 마요네즈 1큰술을 나눠 발라요.", en: "Spread one tablespoon of mayonnaise.", act: { kind: "measure", what: "마요네즈", tool: "tbsp", n: 1 } },
      { ko: "빵, 양상추, 토마토, 햄, 치즈, 빵 순서로 쌓아요.", en: "Stack everything on the bread.", act: { kind: "order", items: [{ emoji: "🍞", ko: "아래 빵" }, { emoji: "🥬", ko: "양상추" }, { emoji: "🍅", ko: "토마토" }, { emoji: "🥓", ko: "햄" }, { emoji: "🧀", ko: "치즈" }, { emoji: "🍞", ko: "위 빵" }], why: "물기 많은 토마토가 빵에 바로 닿지 않게 쌓으면 빵이 눅눅해지지 않아요." } },
      { ko: "살짝 눌러 5분쯤 두었다가 반으로 잘라요.", en: "Cut the sandwich in half.", act: { kind: "tap", look: "chop", verb: "자르기", food: "bread", n: 2 } },
    ],
    taste: { q: "샌드위치라는 이름은 어디에서 왔을까요?", options: ["영국 귀족의 이름", "모래로 만든 빵", "빵을 처음 구운 가게"], right: 0, why: "18세기 영국의 샌드위치 백작이 즐겨 먹어서 붙은 이름으로 알려져 있어요." },
    say: { en: "Can I have a sandwich, please?", ko: "샌드위치 하나 주시겠어요?" },
    amounts: [["식빵", "2장"], ["양상추", "2장"], ["토마토", "1/2개"], ["슬라이스 햄", "2장"], ["슬라이스 치즈", "1장"], ["마요네즈", "1큰술"]],
    tip: "빵을 마른 팬에 살짝 구우면 더 바삭해요.",
    allergens: ["밀", "우유", "달걀", "돼지고기", "토마토"],
  },
  {
    id: "greek", emoji: "🥗", name: "그리스 샐러드", en: "a Greek salad", country: "그리스", level: 1, minutes: 10, serves: 2,
    list: ["tomato", "cucumber", "onion", "olive", "cheese"],
    extra: ["ricecake", "chocolate", "flour"],
    steps: [
      { ko: "토마토와 오이를 깨끗이 씻어요.", en: "Wash the vegetables.", act: { kind: "tap", look: "wash", verb: "씻기", food: "cucumber", n: 4 } },
      { ko: "토마토와 오이는 한입 크기로, 양파는 얇게 썰어요.", en: "Chop the cucumber into bite-size pieces.", act: { kind: "tap", look: "chop", verb: "썰기", food: "cucumber", n: 6 } },
      { ko: "올리브유 2큰술과 레몬즙 1큰술, 소금 한 꼬집을 섞어 소스를 만들어요.", en: "Add two tablespoons of olive oil.", act: { kind: "measure", what: "올리브유", tool: "tbsp", n: 2 } },
      { ko: "채소와 올리브를 담고 소스를 뿌려 섞어요.", en: "Mix the salad gently.", act: { kind: "choose", q: "소스는 언제 뿌리는 게 좋을까요?", options: ["먹기 바로 전에", "하루 전에", "채소를 씻기 전에"], right: 0, why: "소금이 닿으면 채소에서 물이 빠져나와요. 먹기 바로 전에 뿌려야 아삭해요." } },
      { ko: "페타 치즈를 손으로 부숴 맨 위에 올려요.", en: "Put the cheese on top.", act: { kind: "tap", look: "roll", verb: "올리기", food: "cheese", n: 4 } },
    ],
    taste: { q: "그리스 샐러드에 올리는 하얀 치즈의 이름은?", options: ["페타", "체다", "모차렐라"], right: 0, why: "페타는 양젖으로 만드는 그리스 치즈예요. 짭짤해서 소금을 조금만 넣어도 돼요." },
    say: { en: "This salad is so fresh!", ko: "이 샐러드 정말 신선해요!" },
    amounts: [["토마토", "2개"], ["오이", "1개"], ["양파", "1/4개"], ["씨 없는 올리브", "10알"], ["페타 치즈", "100g"], ["올리브유", "2큰술"], ["레몬즙", "1큰술"], ["소금", "한 꼬집"]],
    tip: "양파가 매우면 찬물에 10분 담갔다가 쓰세요.",
    allergens: ["우유", "토마토"],
  },
  {
    id: "springroll", emoji: "🌯", name: "월남쌈", en: "fresh spring rolls", country: "베트남", level: 1, minutes: 20, serves: 2,
    list: ["ricepaper", "shrimp", "cucumber", "carrot", "lettuce"],
    extra: ["butter", "bread", "strawberry"],
    steps: [
      { ko: "채소를 씻어요.", en: "Wash the vegetables.", act: { kind: "tap", look: "wash", verb: "씻기", food: "carrot", n: 4 } },
      { ko: "오이와 당근을 가늘게 채 썰어요.", en: "Cut the carrot into thin strips.", act: { kind: "tap", look: "chop", verb: "채 썰기", food: "carrot", n: 7 } },
      { ko: "라이스페이퍼를 미지근한 물에 잠깐 적셔요.", en: "Dip the rice paper in warm water.", act: { kind: "choose", q: "라이스페이퍼는 물에 얼마나 담글까요?", options: ["앞뒤로 몇 초만", "10분 동안", "담그지 않아요"], right: 0, why: "몇 초만 적셔도 접시 위에서 금세 말랑해져요. 오래 담그면 찢어져요." } },
      { ko: "삶은 새우와 채소를 가운데 아래쪽에 올려요.", en: "Put the shrimp and vegetables on it.", act: { kind: "order", items: [{ emoji: "⚪", ko: "라이스페이퍼" }, { emoji: "🥬", ko: "양상추" }, { emoji: "🥕", ko: "당근과 오이" }, { emoji: "🦐", ko: "새우" }], why: "넓은 양상추를 먼저 깔면 채소가 얇은 피를 찌르지 않아요." } },
      { ko: "양옆을 접고 아래에서 위로 돌돌 말아요.", en: "Fold the sides and roll it up.", act: { kind: "tap", look: "roll", verb: "말기", food: "ricepaper", n: 4 } },
    ],
    taste: { q: "라이스페이퍼는 무엇으로 만들까요?", options: ["쌀", "종이", "감자"], right: 0, why: "이름은 종이(paper)지만 쌀가루 반죽을 얇게 펴서 말린 거예요." },
    say: { en: "Let's roll it up!", ko: "돌돌 말아 보자!" },
    amounts: [["라이스페이퍼", "8장"], ["익힌 칵테일새우", "16마리"], ["오이", "1/2개"], ["당근", "1/2개"], ["양상추", "4장"], ["찍어 먹을 땅콩 소스나 칠리소스", "조금"]],
    tip: "냉동 생새우는 끓는 물에 분홍색이 될 때까지 2~3분 삶아 써요.",
    allergens: ["새우", "땅콩(소스)"],
  },
  {
    id: "onigiri", emoji: "🍙", name: "참치 주먹밥", en: "rice balls", country: "일본", level: 1, minutes: 15, serves: 2,
    list: ["rice", "tuna", "seaweed"],
    extra: ["pasta", "watermelon", "milk", "bread"],
    steps: [
      { ko: "비누로 손을 30초 이상 씻어요.", en: "Wash your hands with soap.", act: { kind: "choose", q: "손은 비누로 얼마나 씻어야 할까요?", options: ["30초 이상", "물만 살짝", "3초"], right: 0, why: "손으로 빚는 음식이라 더 중요해요. 손가락 사이와 손톱 밑까지 씻어요." } },
      { ko: "기름을 뺀 참치에 마요네즈 2큰술을 넣어 섞어요.", en: "Mix the tuna with two tablespoons of mayonnaise.", act: { kind: "measure", what: "마요네즈", tool: "tbsp", n: 2 } },
      { ko: "한 김 식힌 밥에 소금을 한 꼬집 넣고 섞어요.", en: "Add a little salt to the rice.", act: { kind: "tap", look: "stir", verb: "섞기", food: "rice", n: 4 } },
      { ko: "밥을 펴서 참치를 넣고, 감싸 쥔 다음 김을 둘러요.", en: "Put the tuna inside and wrap it in seaweed.", act: { kind: "order", items: [{ emoji: "🍚", ko: "밥 펴기" }, { emoji: "🥫", ko: "참치 넣기" }, { emoji: "✊", ko: "감싸 쥐기" }, { emoji: "⬛", ko: "김 두르기" }], why: "김은 맨 마지막에 둘러야 바삭해요." } },
      { ko: "손에 물을 묻혀 가며 세모 모양으로 다듬어요.", en: "Shape it into a triangle.", act: { kind: "tap", look: "roll", verb: "모양 잡기", food: "rice", n: 5 } },
    ],
    taste: { q: "주먹밥을 빚을 때 손에 물을 묻히는 까닭은?", options: ["밥알이 손에 붙지 않게", "밥을 차갑게 하려고", "밥에 물을 더하려고"], right: 0, why: "손이 젖어 있으면 밥알이 덜 달라붙어요." },
    say: { en: "I made it with my own hands.", ko: "제 손으로 직접 만들었어요." },
    amounts: [["따뜻한 밥", "2공기"], ["참치 캔", "1개(100g)"], ["마요네즈", "2큰술"], ["김밥 김", "1장"], ["소금", "한 꼬집"]],
    tip: "밥이 너무 뜨거우면 손을 데어요. 만질 수 있을 만큼 식힌 다음 빚어요.",
    allergens: ["달걀", "대두"],
  },
  {
    id: "pancake", emoji: "🥞", name: "팬케이크", en: "pancakes", country: "미국", level: 2, minutes: 20, serves: 2,
    list: ["flour", "egg", "milk", "butter"],
    extra: ["garlic", "seaweed", "tuna", "onion"],
    steps: [
      { ko: "밀가루 1컵에 설탕 2큰술, 베이킹파우더 2작은술, 소금 한 꼬집을 섞어요.", en: "Add two teaspoons of baking powder.", act: { kind: "measure", what: "베이킹파우더", tool: "tsp", n: 2 } },
      { ko: "달걀과 우유를 넣고 가루가 안 보일 만큼만 섞어요.", en: "Mix in the egg and milk.", act: { kind: "tap", look: "stir", verb: "섞기", food: "egg", n: 6 } },
      { ko: "팬에 버터를 조금 두르고 약한 불로 달궈요.", en: "Heat the pan on low heat.", act: { kind: "heat", right: "low", miss: { high: "센 불에서는 속이 익기 전에 겉이 타요.", mid: "두툼한 반죽은 속까지 익는 데 시간이 걸려요. 불을 더 줄여 봐요." } } },
      { ko: "반죽을 붓고 윗면에 거품 구멍이 생길 때까지 기다려요.", en: "Wait until you see bubbles on top.", act: { kind: "wait", vessel: "pan", step: 1, unit: "분", looks: [{ say: "반죽이 아직 하얗고 묽어요.", color: "#f6e7bf" }, { say: "가장자리가 조금 굳었어요.", color: "#f2dba4" }, { say: "윗면에 거품 구멍이 뽀글뽀글 생겼어요.", color: "#e8c27a" }, { say: "거품이 터지고 가장자리가 말랐어요.", color: "#dba858" }, { say: "탄 냄새가 나기 시작해요.", color: "#7d4a24" }], good: [2, 3], early: "아직 묽어서 뒤집으면 찢어져요. 조금 더 기다려요.", late: "밑면이 탔어요. 거품이 생기면 바로 뒤집어요.", done: "지금이 뒤집을 때예요! 뒷면은 1~2분만 더 구우면 돼요." } },
      { ko: "뒤집어서 뒷면도 노릇하게 구워요.", en: "Flip the pancake.", act: { kind: "choose", q: "뒤집은 다음 뒤집개로 꾹꾹 누르면 어떻게 될까요?", options: ["공기가 빠져 납작해져요", "더 폭신해져요", "더 커져요"], right: 0, why: "베이킹파우더가 만든 공기 방울이 폭신함의 비밀이에요. 누르지 말고 두세요." } },
    ],
    taste: { q: "팬케이크가 폭신하게 부푸는 것은 무엇 덕분일까요?", options: ["베이킹파우더", "소금", "버터"], right: 0, why: "베이킹파우더가 물과 열을 만나 이산화탄소 방울을 만들어요." },
    say: { en: "Flip it when you see bubbles.", ko: "거품이 보이면 뒤집어요." },
    amounts: [["밀가루(중력분이나 박력분)", "1컵"], ["우유", "3/4컵"], ["달걀", "1개"], ["설탕", "2큰술"], ["베이킹파우더", "2작은술"], ["버터", "1큰술"], ["소금", "한 꼬집"]],
    tip: "반죽을 너무 오래 섞으면 질겨져요. 덩어리가 조금 남아도 괜찮아요.",
    allergens: ["밀", "달걀", "우유"],
  },
  {
    id: "tomatoegg", emoji: "🍳", name: "토마토 달걀 볶음", en: "tomato and egg stir-fry", country: "중국", level: 2, minutes: 15, serves: 2,
    list: ["tomato", "egg", "scallion"],
    extra: ["chocolate", "banana", "ricepaper", "flour"],
    steps: [
      { ko: "토마토를 큼직하게, 대파는 송송 썰어요.", en: "Cut the tomatoes into big pieces.", act: { kind: "tap", look: "chop", verb: "썰기", food: "tomato", n: 5 } },
      { ko: "달걀에 소금 한 꼬집을 넣고 풀어요.", en: "Beat the eggs.", act: { kind: "tap", look: "stir", verb: "풀기", food: "egg", n: 6 } },
      { ko: "기름을 두르고 중간 불에서 달걀을 크게 저어요.", en: "Cook the eggs on medium heat.", act: { kind: "heat", right: "mid", miss: { high: "센 불에서는 달걀이 금세 갈색으로 질겨져요.", low: "약한 불에서는 달걀이 부풀지 않고 축 처져요." } } },
      { ko: "달걀이 몽글몽글하게 익으면 접시에 덜어 둬요.", en: "Take the eggs out when they are soft.", act: { kind: "wait", vessel: "pan", step: 20, unit: "초", looks: [{ say: "아직 달걀물이에요.", color: "#f7d154" }, { say: "가장자리만 익었어요.", color: "#f8da74" }, { say: "몽글몽글하고 촉촉해요.", color: "#fae08a" }, { say: "흐르는 달걀물 없이 폭신하게 익었어요.", color: "#f5d673" }, { say: "갈색으로 변하고 퍽퍽해졌어요.", color: "#a8742c" }], good: [2, 3], early: "아직 흘러내려요. 조금 더 익혀요.", late: "너무 익어서 질겨졌어요. 토마토와 한 번 더 볶으니 일찍 꺼내요.", done: "딱 좋아요! 나중에 토마토와 한 번 더 볶으면서 속까지 익혀요." } },
      { ko: "같은 팬에 대파와 토마토를 볶다가 즙이 나오면 설탕 1작은술과 달걀을 넣고 1분 더 볶아요.", en: "Add one teaspoon of sugar.", act: { kind: "measure", what: "설탕", tool: "tsp", n: 1 } },
    ],
    taste: { q: "토마토에 설탕을 조금 넣는 까닭은?", options: ["신맛을 부드럽게 하려고", "색을 바꾸려고", "빨리 식히려고"], right: 0, why: "단맛이 토마토의 신맛을 감싸 줘요. 서로 다른 맛이 만나면 맛이 부드러워져요." },
    say: { en: "It's sweet and a little sour.", ko: "달콤하고 조금 새콤해요." },
    amounts: [["토마토", "2개"], ["달걀", "3개"], ["대파", "1/2대"], ["식용유", "2큰술"], ["설탕", "1작은술"], ["소금", "1/2작은술"]],
    tip: "밥 위에 올리면 근사한 덮밥이 돼요.",
    allergens: ["달걀", "토마토"],
  },
  {
    id: "taco", emoji: "🌮", name: "타코", en: "tacos", country: "멕시코", level: 2, minutes: 25, serves: 2,
    list: ["tortilla", "beef", "onion", "tomato", "lettuce"],
    extra: ["ricecake", "milk", "strawberry"],
    steps: [
      { ko: "토마토, 양상추, 양파를 잘게 썰어요.", en: "Chop the onion.", act: { kind: "tap", look: "chop", verb: "썰기", food: "onion", n: 6 } },
      { ko: "생고기를 만진 손과 도구는 바로 씻어요.", en: "Wash your hands after touching raw meat.", act: { kind: "choose", q: "생고기를 썬 도마에 채소를 바로 썰어도 될까요?", options: ["안 돼요. 도마를 따로 써요", "물로만 헹구면 돼요", "괜찮아요"], right: 0, why: "생고기의 세균이 채소로 옮을 수 있어요. 도마가 하나라면 채소를 먼저 썰고, 고기는 나중에 썰어요." } },
      { ko: "달군 팬에 다진 소고기와 양파를 넣고 볶아요.", en: "Cook the beef until it is brown.", act: { kind: "wait", vessel: "pan", step: 2, unit: "분", looks: [{ say: "고기가 아직 빨개요.", color: "#b8404a" }, { say: "겉만 갈색이고 속은 분홍색이에요.", color: "#a9655a" }, { say: "분홍색이 거의 남지 않았어요.", color: "#8f5a43" }, { say: "속까지 갈색으로 익었어요.", color: "#7a4a30" }, { say: "국물이 없어지고 노릇해졌어요.", color: "#6b3f26" }, { say: "까맣고 딱딱해졌어요.", color: "#33231b" }], good: [3, 4], early: "다진 고기는 속까지 완전히 익혀야 해요. 분홍색이 없어질 때까지 더 볶아요.", late: "너무 볶아서 딱딱해졌어요.", done: "잘 익었어요! 다진 고기는 분홍색이 남지 않게 속까지 익혀요." } },
      { ko: "고춧가루 1작은술과 소금 1/2작은술을 넣어 양념해요.", en: "Add one teaspoon of chili powder.", act: { kind: "measure", what: "고춧가루", tool: "tsp", n: 1 } },
      { ko: "따뜻한 토르티야에 고기와 채소를 올리고 반으로 접어요.", en: "Fill the tortilla and fold it in half.", act: { kind: "order", items: [{ emoji: "🫓", ko: "토르티야" }, { emoji: "🥩", ko: "볶은 고기" }, { emoji: "🥬", ko: "양상추" }, { emoji: "🍅", ko: "토마토" }], why: "뜨거운 고기를 먼저, 차가운 채소를 나중에 올리면 채소가 아삭해요." } },
    ],
    taste: { q: "멕시코의 전통 토르티야는 무엇으로 만들까요?", options: ["옥수수", "감자", "콩"], right: 0, why: "멕시코에서는 아주 오래전부터 옥수수로 토르티야를 구웠어요. 밀가루로 만든 것도 있어요." },
    say: { en: "Is it spicy?", ko: "매운가요?" },
    amounts: [["토르티야", "4장"], ["다진 소고기", "200g"], ["양파", "1/2개"], ["토마토", "1개"], ["양상추", "3장"], ["고춧가루", "1작은술"], ["소금", "1/2작은술"], ["식용유", "1큰술"]],
    tip: "매운 것이 싫으면 고춧가루 대신 케첩을 1큰술 넣어요.",
    allergens: ["쇠고기", "밀(밀 토르티야)", "토마토"],
  },
  {
    id: "gimbap", emoji: "🍱", name: "김밥", en: "gimbap", country: "한국", level: 2, minutes: 40, serves: 2,
    list: ["rice", "seaweed", "egg", "carrot", "spinach", "ham"],
    extra: ["icecream", "pasta", "olive"],
    steps: [
      { ko: "당근을 가늘게 채 썰어요.", en: "Cut the carrot into thin strips.", act: { kind: "tap", look: "chop", verb: "채 썰기", food: "carrot", n: 7 } },
      { ko: "달걀을 풀어 약한 불에서 부치고, 당근과 햄도 볶아요. 시금치는 살짝 데쳐 물기를 짜요.", en: "Cook the egg on low heat.", act: { kind: "heat", right: "low", miss: { high: "센 불에서는 달걀이 갈색으로 타요. 노란색을 지켜야 예뻐요.", mid: "얇은 달걀은 금세 색이 변해요. 불을 더 줄여 봐요." } } },
      { ko: "따뜻한 밥에 참기름 1큰술과 소금을 넣어 섞어요.", en: "Add one tablespoon of sesame oil.", act: { kind: "measure", what: "참기름", tool: "tbsp", n: 1 } },
      { ko: "김의 거친 면에 밥을 얇게 펴고, 위쪽은 조금 비워 둬요. 그 위에 속재료를 올려요.", en: "Spread the rice on the seaweed.", act: { kind: "order", items: [{ emoji: "⬛", ko: "김 깔기" }, { emoji: "🍚", ko: "밥 펴기" }, { emoji: "🥕", ko: "속재료 올리기" }, { emoji: "🌀", ko: "돌돌 말기" }], why: "김 위쪽을 비워 두면 끝이 잘 붙어요." } },
      { ko: "김발로 돌돌 말고, 칼에 참기름을 발라 한입 크기로 썰어요.", en: "Roll it up and slice it.", act: { kind: "tap", look: "roll", verb: "말기", food: "seaweed", n: 5 } },
    ],
    taste: { q: "김밥을 썰 때 칼에 참기름을 바르는 까닭은?", options: ["밥알이 칼에 붙지 않게", "칼을 날카롭게 하려고", "김을 익히려고"], right: 0, why: "기름막 덕분에 밥알이 덜 붙어서 단면이 깔끔해요." },
    say: { en: "We eat gimbap on picnics.", ko: "우리는 소풍 갈 때 김밥을 먹어요." },
    amounts: [["밥", "2공기"], ["김밥 김", "2장"], ["달걀", "2개"], ["당근", "1/2개"], ["시금치", "한 줌"], ["김밥용 햄", "2줄"], ["참기름", "1큰술"], ["소금", "1/2작은술"]],
    tip: "김밥은 쉽게 상해요. 만든 날 바로 먹고, 더운 날에는 들고 다니는 시간을 줄여요.",
    allergens: ["달걀", "돼지고기", "대두"],
  },
  {
    id: "tteokguk", emoji: "🍲", name: "떡국", en: "rice cake soup", country: "한국", level: 3, minutes: 30, serves: 2,
    list: ["ricecake", "beef", "egg", "scallion", "garlic"],
    extra: ["chocolate", "cheese", "watermelon"],
    steps: [
      { ko: "떡을 찬물에 담가 두고, 대파를 어슷하게 썰어요.", en: "Slice the green onions.", act: { kind: "tap", look: "chop", verb: "썰기", food: "scallion", n: 5 } },
      { ko: "냄비에 참기름을 두르고 소고기와 마늘을 볶다가 물 5컵을 부어요.", en: "Pour in five cups of water.", act: { kind: "measure", what: "물", tool: "cup", n: 5 } },
      { ko: "센 불로 끓이다가, 끓어오르면 중간 불로 줄이고 거품을 걷어요.", en: "Bring it to a boil on high heat.", act: { kind: "heat", right: "high", miss: { low: "물 다섯 컵이 끓으려면 한참 걸려요. 처음에는 불을 키워요.", mid: "처음에는 빨리 끓이는 게 좋아요. 끓은 다음에 중간 불로 줄여요." } } },
      { ko: "떡을 넣고 떠오를 때까지 끓여요.", en: "Boil the rice cakes until they float.", act: { kind: "wait", vessel: "pot", step: 1, unit: "분", looks: [{ say: "떡이 바닥에 가라앉아 있어요.", color: "#efe6d2" }, { say: "아직 딱딱해요.", color: "#efe6d2" }, { say: "몇 개가 움직이기 시작해요.", color: "#f0e8d6" }, { say: "떡이 동동 떠올랐어요.", color: "#f3ecdc" }, { say: "떡이 떠올라 말랑말랑해요.", color: "#f3ecdc" }, { say: "떡이 풀어져 국물이 걸쭉해졌어요.", color: "#d9cdb2" }], good: [3, 4], early: "떡이 아직 딱딱해요. 물 위로 떠오를 때까지 기다려요.", late: "떡이 퍼졌어요. 떠오르면 곧 불을 꺼요.", done: "떡이 떠오르면 다 익었다는 뜻이에요!" } },
      { ko: "국간장 1큰술로 간을 맞추고, 풀어 둔 달걀과 대파를 넣어 한 번 더 끓여요.", en: "Season it with one tablespoon of soy sauce.", act: { kind: "measure", what: "국간장", tool: "tbsp", n: 1 } },
    ],
    taste: { q: "한국에서는 떡국을 주로 언제 먹을까요?", options: ["설날", "추석", "한글날"], right: 0, why: "설날에 떡국을 먹으면 나이를 한 살 더 먹는다고 말해요." },
    say: { en: "Happy New Year! Let's eat tteokguk.", ko: "새해 복 많이 받으세요! 떡국 먹어요." },
    amounts: [["떡국 떡", "300g"], ["소고기(국거리)", "100g"], ["물", "5컵"], ["달걀", "1개"], ["대파", "1/2대"], ["다진 마늘", "1/2큰술"], ["국간장", "1큰술"], ["참기름", "1큰술"], ["소금", "모자라면 조금"]],
    tip: "소고기를 볶은 다음 물을 붓고 10분 넘게 끓이면 국물이 더 깊어져요.",
    allergens: ["쇠고기", "달걀", "대두", "밀(간장)"],
  },
  {
    id: "pasta", emoji: "🍝", name: "토마토 스파게티", en: "tomato spaghetti", country: "이탈리아", level: 3, minutes: 25, serves: 2,
    list: ["pasta", "tomato", "garlic", "onion", "cheese"],
    extra: ["seaweed", "ricepaper", "banana"],
    steps: [
      { ko: "마늘은 얇게, 양파와 토마토는 잘게 썰어요.", en: "Slice the garlic.", act: { kind: "tap", look: "chop", verb: "썰기", food: "garlic", n: 6 } },
      { ko: "물 10컵을 끓이고 소금 1큰술을 넣어요.", en: "Add one tablespoon of salt to the water.", act: { kind: "measure", what: "소금", tool: "tbsp", n: 1 } },
      { ko: "면을 넣고 봉지에 적힌 시간만큼 삶아요. 이 면은 8분짜리예요.", en: "Boil the spaghetti for eight minutes.", act: { kind: "wait", vessel: "pot", step: 2, unit: "분", looks: [{ say: "면이 막대기처럼 뻣뻣해요.", color: "#ecd28a" }, { say: "겉만 조금 휘어요.", color: "#ecd28a" }, { say: "휘어지지만 속이 딱딱해요.", color: "#eed694" }, { say: "가운데에 하얀 심이 보여요.", color: "#f0da9e" }, { say: "심이 거의 없고 씹는 맛이 있어요.", color: "#f2dfa8" }, { say: "부드럽게 다 익었어요.", color: "#f4e4b4" }, { say: "퉁퉁 불었어요.", color: "#f7edcf" }], good: [4, 5], early: "아직 속이 딱딱해요. 봉지에 적힌 8분을 기억해요.", late: "면이 불었어요. 시간을 재는 게 좋아요.", done: "알맞게 익었어요! 살짝 씹히는 상태를 이탈리아 말로 알 덴테라고 해요." } },
      { ko: "팬에 올리브유와 마늘, 양파를 약한 불로 볶다가 토마토를 넣고 10분 끓여요.", en: "Cook the garlic on low heat.", act: { kind: "heat", right: "low", miss: { high: "마늘은 금세 타서 쓴맛이 나요.", mid: "마늘 향을 천천히 우려내려면 불을 더 줄여요." } } },
      { ko: "면을 소스에 넣고 버무린 다음 치즈를 뿌려요.", en: "Mix the spaghetti with the sauce.", act: { kind: "choose", q: "소스가 뻑뻑할 때 넣으면 좋은 것은?", options: ["면 삶은 물", "얼음", "우유"], right: 0, why: "면 삶은 물에는 녹말이 녹아 있어서 소스가 면에 잘 붙어요. 버리기 전에 반 컵 남겨 두세요." } },
    ],
    taste: { q: "'알 덴테(al dente)'는 어떤 상태일까요?", options: ["씹는 맛이 살짝 남은 면", "아주 푹 익은 면", "튀긴 면"], right: 0, why: "이탈리아 말로 '이로 씹기 좋게'라는 뜻이에요." },
    say: { en: "How long should I boil it?", ko: "얼마나 삶아야 해요?" },
    amounts: [["스파게티 면", "200g"], ["물", "10컵"], ["소금", "1큰술"], ["토마토", "4개(또는 토마토 캔 1개)"], ["양파", "1/2개"], ["마늘", "4쪽"], ["올리브유", "3큰술"], ["치즈 가루", "조금"]],
    tip: "토마토의 신맛이 강하면 설탕을 1작은술 넣어요.",
    allergens: ["밀", "우유", "토마토"],
  },
  {
    id: "curry", emoji: "🍛", name: "치킨 카레", en: "chicken curry", country: "인도", level: 3, minutes: 40, serves: 3,
    list: ["chicken", "onion", "potato", "carrot", "curry", "rice"],
    extra: ["strawberry", "seaweed", "ricepaper"],
    steps: [
      { ko: "채소를 먼저 썰고, 닭고기는 나중에 한입 크기로 썰어요.", en: "Cut the potatoes and carrot.", act: { kind: "tap", look: "chop", verb: "썰기", food: "potato", n: 6 } },
      { ko: "양파를 중간 불에서 노릇하게 볶고, 닭고기를 넣어 겉을 익혀요.", en: "Fry the onion on medium heat.", act: { kind: "heat", right: "mid", miss: { high: "센 불에서는 양파가 달아지기 전에 타요.", low: "약한 불에서는 노릇해지는 데 너무 오래 걸려요." } } },
      { ko: "감자와 당근을 넣고 물 3컵을 부어요.", en: "Pour in three cups of water.", act: { kind: "measure", what: "물", tool: "cup", n: 3 } },
      { ko: "뚜껑을 덮고 감자에 젓가락이 쑥 들어갈 때까지 끓여요.", en: "Cook until the potatoes are soft.", act: { kind: "wait", vessel: "pot", step: 5, unit: "분", looks: [{ say: "감자가 딱딱해요.", color: "#e9d9ae" }, { say: "젓가락이 겉에만 들어가요.", color: "#e8d5a2" }, { say: "조금 더 힘을 줘야 들어가요.", color: "#e6cf94" }, { say: "감자에 젓가락이 쑥 들어가요.", color: "#e2c784" }, { say: "감자가 포슬포슬하게 익었어요.", color: "#dfc07a" }, { say: "감자가 부서져서 없어졌어요.", color: "#c9a659" }], good: [3, 4], early: "감자와 닭고기는 속까지 익는 데 시간이 걸려요. 조금 더 끓여요.", late: "너무 끓여서 감자가 다 풀어졌어요.", done: "잘 익었어요! 가장 큰 닭고기를 잘라 속까지 하얗게 익었는지도 확인해요." } },
      { ko: "불을 끄고 카레 가루를 풀어 섞은 다음, 약한 불에서 저으며 5분 더 끓여요.", en: "Stir in the curry powder.", act: { kind: "tap", look: "stir", verb: "젓기", food: "curry", n: 6 } },
    ],
    taste: { q: "카레가 노란 것은 어떤 향신료 때문일까요?", options: ["강황", "후추", "계피"], right: 0, why: "강황은 뿌리를 말려 빻은 가루예요. 옷에 묻으면 잘 안 지워지니 앞치마를 입어요." },
    say: { en: "It smells wonderful!", ko: "냄새가 정말 좋아요!" },
    amounts: [["닭고기(안심이나 다리살)", "300g"], ["감자", "2개"], ["당근", "1/2개"], ["양파", "1개"], ["카레 가루", "80g"], ["물", "3컵"], ["식용유", "2큰술"], ["밥", "3공기"]],
    tip: "남은 카레는 냄비째 두지 말고, 작은 통에 나눠 식힌 다음 2시간 안에 냉장고에 넣어요.",
    allergens: ["닭고기", "밀(카레 가루)", "우유(카레 가루)", "대두(카레 가루)"],
  },
  {
    id: "bibimbap", emoji: "🥘", name: "비빔밥", en: "bibimbap", country: "한국", level: 3, minutes: 30, serves: 2,
    list: ["rice", "spinach", "carrot", "mushroom", "egg", "beef"],
    extra: ["bread", "chocolate", "milk"],
    steps: [
      { ko: "당근은 채 썰고 버섯은 얇게 썰어요.", en: "Slice the mushrooms.", act: { kind: "tap", look: "chop", verb: "썰기", food: "mushroom", n: 6 } },
      { ko: "끓는 물에 시금치를 데쳐요.", en: "Blanch the spinach.", act: { kind: "wait", vessel: "pot", step: 15, unit: "초", looks: [{ say: "시금치가 아직 뻣뻣해요.", color: "#5f9a4a" }, { say: "숨이 살짝 죽었어요.", color: "#4c9440" }, { say: "선명한 초록색으로 부드러워졌어요.", color: "#2f8b34" }, { say: "색이 누렇게 변했어요.", color: "#8a8b3c" }, { say: "흐물흐물해졌어요.", color: "#7b7440" }], good: [1, 2], early: "아직 뻣뻣해요. 잠깐만 더 담가요.", late: "너무 오래 데쳤어요. 시금치는 30초쯤이면 충분해요.", done: "좋아요! 바로 찬물에 헹구면 초록색이 그대로 남아요." } },
      { ko: "시금치의 물기를 짜고 참기름 1작은술로 무쳐요.", en: "Add one teaspoon of sesame oil.", act: { kind: "measure", what: "참기름", tool: "tsp", n: 1 } },
      { ko: "당근, 버섯, 소고기를 중간 불에서 따로따로 볶고 달걀을 부쳐요.", en: "Fry the vegetables one by one.", act: { kind: "choose", q: "당근, 버섯, 소고기 중에 무엇을 먼저 볶으면 좋을까요?", options: ["색이 옅고 깨끗한 채소부터", "소고기부터", "한꺼번에 모두"], right: 0, why: "채소를 먼저 볶으면 팬을 덜 닦아도 되고 저마다의 색과 맛이 살아요." } },
      { ko: "밥 위에 나물과 고기를 빙 둘러 담고, 가운데 달걀을 올려요. 고추장을 넣고 비벼 먹어요.", en: "Mix everything together and enjoy.", act: { kind: "tap", look: "stir", verb: "비비기", food: "rice", n: 7 } },
    ],
    taste: { q: "'비빔밥'의 '비빔'은 영어로 무엇일까요?", options: ["mixed", "fried", "frozen"], right: 0, why: "bibim은 mixed(섞은), bap은 rice(밥)라는 뜻이에요." },
    say: { en: "Mix it well before you eat.", ko: "먹기 전에 잘 비비세요." },
    amounts: [["밥", "2공기"], ["시금치", "한 줌"], ["당근", "1/2개"], ["버섯", "4개"], ["소고기(다진 것)", "100g"], ["달걀", "2개"], ["참기름", "1큰술"], ["간장", "1큰술"], ["고추장", "1~2큰술"]],
    tip: "매운 것이 싫으면 고추장 대신 간장과 참기름으로 비벼요.",
    allergens: ["달걀", "쇠고기", "대두", "밀(간장, 고추장)"],
  },
];
export const recipeOf = (id: string) => RECIPES.find((r) => r.id === id);

/** Knives and fire are in every kitchen, so every recipe says so. */
export const ADULT_NOTE: Record<LevelId, string> = {
  1: "칼을 쓸 때는 어른과 함께해요.",
  2: "칼과 불을 써요. 어린이는 꼭 어른과 함께 만들어요.",
  3: "뜨거운 물과 불을 써요. 어린이는 꼭 어른과 함께 만들어요.",
};

export type Rnd = () => number;
export function shuffle<T>(list: readonly T[], rnd: Rnd = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The shopping list, read aloud: "bread, lettuce and ham". */
export function listEn(ids: FoodId[]) {
  const names = ids.map((id) => FOODS[id].en);
  return `We need ${names.slice(0, -1).join(", ")} and ${names.at(-1)}.`;
}

/** A Korean word with the particle that fits its last letter: josa("밥", "을", "를"). */
export function josa(word: string, closed: string, open: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return `${word}${code >= 0 && code % 28 ? closed : open}`;
}

export function checkBasket(r: Recipe, basket: FoodId[]): Verdict {
  const wrong = basket.find((id) => !r.list.includes(id));
  if (wrong) return { ok: false, say: `${josa(FOODS[wrong].ko, "은", "는")} 목록에 없어요. 다시 눌러 빼 주세요.` };
  const missing = r.list.filter((id) => !basket.includes(id));
  if (missing.length) return { ok: false, say: `아직 ${missing.length}가지가 모자라요. 목록에서 "${FOODS[missing[0]].en}" 찾아보세요.` };
  return { ok: true, say: "장보기 끝! 필요한 재료를 모두 담았어요." };
}

export function checkMeasure(a: Extract<Act, { kind: "measure" }>, tool: Tool, n: number): Verdict {
  const want = TOOLS[a.tool];
  if (tool !== a.tool) return { ok: false, say: `영어 문장을 다시 봐요. ${want.en}은 ${want.ko}이고 ${want.ml}mL예요.` };
  if (n !== a.n) return { ok: false, say: n < a.n ? "조금 모자라요. 더 넣어 볼까요?" : "너무 많아요. 비우고 다시 재 볼까요?" };
  return { ok: true, say: `${a.what} ${a.n}${want.ko}, 정확해요! 1${want.ko}은 ${want.ml}mL예요.` };
}

export function checkWait(a: Extract<Act, { kind: "wait" }>, at: number): Verdict {
  if (at < a.good[0]) return { ok: false, say: a.early };
  if (at > a.good[1]) return { ok: false, say: a.late };
  return { ok: true, say: a.done };
}

/** 0 to 100 from the misses of each judged part. A dish that is finished is never worth nothing. */
export function scoreOf(misses: number[]) {
  if (!misses.length) return 100;
  return Math.round((misses.reduce((sum, m) => sum + Math.max(0, 1 - m * 0.4), 0) / misses.length) * 100);
}
export const starsOf = (score: number) => (score >= 90 ? 3 : score >= 65 ? 2 : 1);
/** Handwork is not judged. */
export const judged = (a: Act) => a.kind !== "tap";
