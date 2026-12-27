/**
 * Seasonal festivals: when each one is on, its words, and the places that go with it.
 * No other imports, so `npm test` can run it. Costumes sold only during a festival are in lib/shop.ts (`festival`),
 * decorations in components/scene/Festival.tsx.
 */
export type FestivalId = "blossom" | "halloween" | "snow";

export type FestivalWord = { en: string; ko: string; emoji: string; line: string; lineKo: string };
export type Festival = {
  /** Saved with the account, so never change it. */
  id: FestivalId;
  name: string;
  emoji: string;
  /** First and last day, "MM-DD". A festival may run over New Year. */
  from: string;
  to: string;
  intro: string;
  /** What lies around the village, with its counter. */
  piece: string;
  /** One word for each piece, in the order of the pieces. */
  words: FestivalWord[];
  /** Landmarks that suit the season. */
  places: { id: string; look: string }[];
};

/** Pieces hidden in the village each day of a festival. */
export const PIECES = 8;
export const PIECE_REWARD = 3;
/** For the word quiz, once a day. Passing it gives a festival stamp. */
export const QUIZ_COINS = 15;
export const QUIZ_LENGTH = 4;
/** Stamps, one a day at most, for the costume that is not for sale. */
export const STAMPS_FOR_GIFT = 3;

const w = (en: string, ko: string, emoji: string, line: string, lineKo: string): FestivalWord => ({ en, ko, emoji, line, lineKo });

export const FESTIVALS: Festival[] = [
  {
    id: "blossom",
    name: "벚꽃 축제",
    emoji: "🌸",
    from: "03-20",
    to: "04-20",
    intro: "마을 나무마다 벚꽃이 활짝 폈어요. 바람에 날리는 꽃잎 사이로 봄 낱말을 찾아보세요.",
    piece: "벚꽃",
    words: [
      w("cherry blossom", "벚꽃", "🌸", "The cherry blossoms are pink.", "벚꽃이 분홍색이에요."),
      w("petal", "꽃잎", "🌺", "A petal landed on my hand.", "꽃잎이 내 손에 내려앉았어요."),
      w("picnic", "소풍", "🧺", "Let's have a picnic.", "우리 소풍 가요."),
      w("breeze", "산들바람", "🍃", "I feel a warm breeze.", "따뜻한 산들바람이 느껴져요."),
      w("butterfly", "나비", "🦋", "A butterfly is on the flower.", "나비가 꽃 위에 있어요."),
      w("kite", "연", "🪁", "We fly a kite in the park.", "우리는 공원에서 연을 날려요."),
      w("sprout", "새싹", "🌱", "A green sprout came up.", "초록 새싹이 돋았어요."),
      w("ladybug", "무당벌레", "🐞", "The ladybug has black dots.", "무당벌레는 까만 점이 있어요."),
    ],
    places: [
      { id: "gyeongbok", look: "봄이면 궁궐 연못가에 꽃이 피어요." },
      { id: "himeji", look: "하얀 성 둘레에 벚나무가 가득한 곳이에요." },
      { id: "lincoln", look: "가까운 호숫가에서 해마다 벚꽃 축제가 열려요." },
    ],
  },
  {
    id: "halloween",
    name: "할로윈 축제",
    emoji: "🎃",
    from: "10-15",
    to: "10-31",
    intro: "호박 등불이 켜지고 박쥐가 날아다녀요. 마을에 숨은 사탕을 찾아 가을밤 낱말을 모아 보세요.",
    piece: "사탕",
    words: [
      w("pumpkin", "호박", "🎃", "The pumpkin has a big smile.", "호박이 활짝 웃고 있어요."),
      w("costume", "분장 옷", "🥸", "I like your costume.", "네 분장 옷이 마음에 들어."),
      w("candy", "사탕", "🍬", "May I have some candy?", "사탕 좀 먹어도 돼요?"),
      w("ghost", "유령", "👻", "The little ghost is friendly.", "꼬마 유령은 다정해요."),
      w("bat", "박쥐", "🦇", "Bats fly at night.", "박쥐는 밤에 날아요."),
      w("spider", "거미", "🕷️", "A spider makes a web.", "거미가 거미줄을 만들어요."),
      w("owl", "부엉이", "🦉", "The owl is awake at night.", "부엉이는 밤에 깨어 있어요."),
      w("moon", "달", "🌕", "The moon is round tonight.", "오늘 밤 달이 둥글어요."),
    ],
    places: [
      { id: "edinburgh", look: "할로윈이 시작된 켈트 사람들의 땅, 스코틀랜드의 오래된 성이에요." },
      { id: "neuschwanstein", look: "동화 속 성처럼 뾰족한 탑이 솟아 있어요." },
      { id: "empirestate", look: "뉴욕에서는 할로윈 밤에 큰 분장 행진이 열려요." },
    ],
  },
  {
    id: "snow",
    name: "눈꽃 축제",
    emoji: "❄️",
    from: "12-15",
    to: "01-31",
    intro: "마을에 하얀 눈이 내렸어요. 반짝이는 눈꽃을 찾아 겨울 낱말을 모아 보세요.",
    piece: "눈꽃",
    words: [
      w("snowflake", "눈송이", "❄️", "Every snowflake is different.", "눈송이는 모두 달라요."),
      w("snowman", "눈사람", "⛄", "Let's build a snowman.", "우리 눈사람 만들자."),
      w("mittens", "벙어리장갑", "🧤", "My mittens are warm.", "내 벙어리장갑은 따뜻해요."),
      w("scarf", "목도리", "🧣", "Put on your scarf.", "목도리를 두르세요."),
      w("sled", "썰매", "🛷", "The sled goes fast.", "썰매가 빨리 가요."),
      w("ice skates", "스케이트", "⛸️", "I put on my ice skates.", "나는 스케이트를 신어요."),
      w("hot chocolate", "핫초코", "☕", "This hot chocolate is sweet.", "이 핫초코는 달콤해요."),
      w("present", "선물", "🎁", "This present is for you.", "이 선물은 네 거야."),
    ],
    places: [
      { id: "matterhorn", look: "한여름에도 꼭대기에 눈이 남아 있는 산이에요." },
      { id: "fuji", look: "겨울이면 꼭대기가 하얗게 덮여요." },
      { id: "peritomoreno", look: "파랗게 빛나는 커다란 얼음 강을 만나요." },
    ],
  },
];

export const festivalOf = (id: FestivalId) => FESTIVALS.find((f) => f.id === id)!;

/** `day` is "YYYY-MM-DD" throughout, like today(). */
export function festivalOn(day: string): Festival | null {
  const d = day.slice(5);
  return FESTIVALS.find((f) => (f.from <= f.to ? d >= f.from && d <= f.to : d >= f.from || d <= f.to)) ?? null;
}

const year = (day: string) => Number(day.slice(0, 4));
const apart = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

/** One year's round of a festival, such as "snow-2026". January belongs to the round that began in December. */
export function editionOf(f: Festival, day: string): string {
  const began = f.from > f.to && day.slice(5) <= f.to ? year(day) - 1 : year(day);
  return `${f.id}-${began}`;
}

/** Days until the last day of a festival that is on; 0 on the last day. */
export function daysLeft(f: Festival, day: string): number {
  const end = f.from > f.to && day.slice(5) >= f.from ? year(day) + 1 : year(day);
  return apart(day, `${end}-${f.to}`);
}

/** Days until a festival opens next. */
export function daysUntil(f: Festival, day: string): number {
  return apart(day, `${day.slice(5) < f.from ? year(day) : year(day) + 1}-${f.from}`);
}

export const nextFestival = (day: string) => [...FESTIVALS].sort((a, b) => daysUntil(a, day) - daysUntil(b, day))[0];

/** "03-20" → "3월 20일" */
export const dateKo = (md: string) => `${Number(md.slice(0, 2))}월 ${Number(md.slice(3))}일`;
export const periodKo = (f: Festival) => `${dateKo(f.from)}~${dateKo(f.to)}`;

function shuffled<T>(list: T[], rnd: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export type FestivalQuestion = { word: FestivalWord; choices: string[] };
/** Hear a word, pick its meaning out of three. */
export function newQuiz(f: Festival, rnd: () => number = Math.random): FestivalQuestion[] {
  return shuffled(f.words, rnd)
    .slice(0, QUIZ_LENGTH)
    .map((word) => {
      const others = shuffled(f.words.filter((x) => x !== word), rnd).slice(0, 2);
      return { word, choices: shuffled([word, ...others], rnd).map((x) => x.ko) };
    });
}
