import { ANIMALS, type AnimalKind } from "./animals";

/**
 * Keeper play at the zoo: an animal asks for its food in English ("Three carrots, please."), and you put the right
 * food, and the right number of it, in the bucket. No Three.js or DOM, so `npm test` can check every rule.
 */
export const HUNGRY_A_DAY = 3;
/** For each of the day's hungry animals, and once more when all of them have eaten. The others eat for friendship only. */
export const FEED_REWARD = 6;
export const HUNGRY_BONUS = 12;
/** Fed on this many days, an animal trusts you enough to show you its baby. */
export const HEARTS = 3;
export const BABY_REWARD = 10;
export const ALL_BABIES_BONUS = 50;
export const MOST_PIECES = 5;

export type FoodId = "meat" | "chicken" | "fish" | "squid" | "shrimp" | "banana" | "carrot" | "leaves" | "bamboo" | "grass" | "hay";
export type Food = { emoji: string; ko: string; /** Counter word that follows a Korean number. */ unit: string; one: string; many: string };
export const FOODS: Record<FoodId, Food> = {
  meat: { emoji: "🥩", ko: "고기", unit: "덩이", one: "piece of meat", many: "pieces of meat" },
  chicken: { emoji: "🍗", ko: "닭다리", unit: "개", one: "chicken leg", many: "chicken legs" },
  fish: { emoji: "🐟", ko: "물고기", unit: "마리", one: "fish", many: "fish" },
  squid: { emoji: "🦑", ko: "오징어", unit: "마리", one: "squid", many: "squid" },
  shrimp: { emoji: "🦐", ko: "새우", unit: "마리", one: "shrimp", many: "shrimp" },
  banana: { emoji: "🍌", ko: "바나나", unit: "개", one: "banana", many: "bananas" },
  carrot: { emoji: "🥕", ko: "당근", unit: "개", one: "carrot", many: "carrots" },
  leaves: { emoji: "🌿", ko: "잎 달린 가지", unit: "개", one: "leafy branch", many: "leafy branches" },
  bamboo: { emoji: "🎋", ko: "대나무", unit: "줄기", one: "stick of bamboo", many: "sticks of bamboo" },
  grass: { emoji: "🌱", ko: "풀", unit: "다발", one: "bunch of grass", many: "bunches of grass" },
  hay: { emoji: "🌾", ko: "건초", unit: "단", one: "bundle of hay", many: "bundles of hay" },
};

/** `food` is what it asks for. `also` it would eat too, so those are never offered as a wrong answer. */
export const DIETS: Record<AnimalKind, { food: FoodId; also: FoodId[]; tip: string }> = {
  lion: { food: "meat", also: ["chicken", "fish"], tip: "사자는 고기만 먹는 육식 동물이에요." },
  elephant: { food: "hay", also: ["grass", "leaves", "banana", "carrot", "bamboo"], tip: "어른 코끼리는 하루에 100kg이 넘게 먹어요." },
  giraffe: { food: "leaves", also: ["hay", "grass", "carrot", "banana"], tip: "기린은 긴 혀로 높은 가지의 잎을 훑어 먹어요." },
  panda: { food: "bamboo", also: ["leaves", "grass", "carrot", "hay"], tip: "판다가 먹는 것은 거의 다 대나무예요." },
  penguin: { food: "fish", also: ["squid", "shrimp"], tip: "펭귄은 물고기를 씹지 않고 통째로 삼켜요." },
  monkey: { food: "banana", also: ["carrot", "leaves", "shrimp", "grass"], tip: "단 과일은 간식이에요. 동물원에서는 채소와 잎도 골고루 줘요." },
  zebra: { food: "grass", also: ["hay", "leaves", "carrot", "banana"], tip: "얼룩말은 하루의 절반이 넘도록 풀을 뜯어요." },
  rabbit: { food: "carrot", also: ["hay", "grass", "leaves", "banana"], tip: "당근은 간식으로 조금만! 토끼의 주식은 건초예요." },
  bear: { food: "fish", also: ["meat", "chicken", "squid", "shrimp", "banana", "carrot", "leaves", "grass"], tip: "곰은 물고기, 열매, 풀뿌리까지 가리지 않고 먹는 잡식 동물이에요." },
  flamingo: { food: "shrimp", also: ["fish", "squid"], tip: "새우와 조류의 붉은 색소가 깃털을 분홍색으로 물들여요." },
  tiger: { food: "meat", also: ["chicken", "fish"], tip: "호랑이는 혼자 사냥하는 육식 동물이에요." },
  hippo: { food: "grass", also: ["hay", "leaves", "carrot", "banana"], tip: "하마는 덩치가 커도 주로 풀을 먹어요." },
  kangaroo: { food: "grass", also: ["hay", "leaves", "carrot", "banana"], tip: "캥거루는 풀을 되새김질하듯 다시 씹기도 해요." },
  koala: { food: "leaves", also: ["grass"], tip: "코알라는 거의 유칼립투스 잎만 먹어요. 다른 동물에게는 독이 될 수 있는 잎이에요." },
  crocodile: { food: "chicken", also: ["meat", "fish", "squid", "shrimp"], tip: "악어는 씹지 못해서 먹이를 찢거나 통째로 삼켜요." },
  seal: { food: "squid", also: ["fish", "shrimp"], tip: "물범은 물고기와 오징어를 잡으러 깊이 잠수해요." },
  cheetah: { food: "meat", also: ["chicken", "fish"], tip: "치타는 주로 낮에, 짧고 빠르게 달려서 사냥해요." },
  rhino: { food: "hay", also: ["grass", "leaves", "carrot", "banana", "bamboo"], tip: "코뿔소는 그 큰 몸을 풀과 잎만 먹고 키워요." },
  gorilla: { food: "leaves", also: ["grass", "hay", "bamboo", "banana", "carrot"], tip: "고릴라는 잎과 줄기, 열매를 먹어요. 수컷은 하루에 20kg 가까이 먹기도 해요." },
  wolf: { food: "meat", also: ["chicken", "fish"], tip: "늑대는 한 번에 고기를 9kg까지 먹을 수 있어요." },
};

const NUMBERS = ["", "one", "two", "three", "four", "five"];
const KO_NUMBERS = ["", "한", "두", "세", "네", "다섯"];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

const MOD = 2147483647;
const seedOf = (text: string) => [...text].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % MOD, 7);
function shuffled<T>(list: readonly T[], seed: number): T[] {
  let s = (seed % (MOD - 1)) + 1;
  const rnd = () => (s = (s * 16807) % MOD) / MOD;
  for (let i = 0; i < 4; i++) rnd();
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The animals waiting for food today, the same for everyone. */
export const hungryOn = (date: string): AnimalKind[] => shuffled(ANIMALS.map((a) => a.id), seedOf(`hungry ${date}`)).slice(0, HUNGRY_A_DAY);

export type Order = { food: FoodId; count: number; en: string; ko: string; choices: FoodId[] };
/** What this animal asks for today. Asking again on the same day gives the same order. */
export function orderOf(id: AnimalKind, date: string): Order {
  const { food, also } = DIETS[id];
  const f = FOODS[food];
  const seed = seedOf(`${id} ${date}`);
  const count = shuffled([1, 2, 3, 4, 5], seed)[0];
  const wrong = shuffled((Object.keys(FOODS) as FoodId[]).filter((x) => x !== food && !also.includes(x)), seed + 1).slice(0, 2);
  return {
    food,
    count,
    en: `${cap(NUMBERS[count])} ${count === 1 ? f.one : f.many}, please.`,
    ko: `${f.ko} ${KO_NUMBERS[count]} ${f.unit} 주세요.`,
    choices: shuffled([food, ...wrong], seed + 2),
  };
}

export type Bucket = { food: FoodId; count: number } | null;
/** What to say about a bucket, without giving the answer away. "right" when it is what the animal asked for. */
export function checkBucket(order: Order, bucket: Bucket): "empty" | "food" | "more" | "fewer" | "right" {
  if (!bucket || bucket.count < 1) return "empty";
  if (bucket.food !== order.food) return "food";
  if (bucket.count < order.count) return "more";
  return bucket.count > order.count ? "fewer" : "right";
}

export type Fed = { feeds: Partial<Record<AnimalKind, number>>; fedOn: { date: string; got: AnimalKind[] } };
export const heartsOf = (feeds: Fed["feeds"], id: AnimalKind) => Math.min(HEARTS, feeds[id] ?? 0);
export const hasBaby = (feeds: Fed["feeds"], id: AnimalKind) => heartsOf(feeds, id) >= HEARTS;

export type FeedResult = { coins: number; hearts: number; baby: boolean; allFed: boolean; allBabies: boolean };
/** Feed an animal: once a day each. Null when it has already eaten today. */
export function feedAnimal(s: Fed, id: AnimalKind, date: string): { next: Fed; result: FeedResult } | null {
  const got = s.fedOn.date === date ? s.fedOn.got : [];
  if (got.includes(id)) return null;
  const hungry = hungryOn(date);
  const now = [...got, id];
  const feeds = { ...s.feeds, [id]: (s.feeds[id] ?? 0) + 1 };
  const baby = hasBaby(feeds, id) && !hasBaby(s.feeds, id);
  const allBabies = baby && ANIMALS.every((a) => hasBaby(feeds, a.id));
  const allFed = hungry.includes(id) && hungry.every((h) => now.includes(h));
  const coins = (hungry.includes(id) ? FEED_REWARD : 0) + (allFed ? HUNGRY_BONUS : 0) + (baby ? BABY_REWARD : 0) + (allBabies ? ALL_BABIES_BONUS : 0);
  return { next: { feeds, fedOn: { date, got: now } }, result: { coins, hearts: heartsOf(feeds, id), baby, allFed, allBabies } };
}
