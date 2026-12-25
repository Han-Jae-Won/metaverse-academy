import type { CourseId, QuizQuestion } from "./courses/types";

/**
 * The picture books: words, pictures and listening questions. Nothing here depends on the browser, so
 * scripts/books.test.mjs can read every page. The pictures are drawn by components/ui/BookArt.tsx.
 */
export type Backdrop = "meadow" | "rain" | "snow" | "autumn" | "room" | "bedroom" | "nightroom" | "sea" | "nightsea";
export type Creature = "bear" | "rabbit" | "fox" | "cat" | "dog";
export type Prop =
  | "duck" | "turtle" | "tree" | "bush" | "pond" | "table" | "bed" | "house" | "boat" | "sun" | "moon" | "cloud" | "umbrella"
  | "rainbow" | "letter" | "mound" | "sprout" | "sunflower" | "can" | "apple" | "soup" | "ball" | "basin" | "flower" | "box" | "book"
  | "leaves" | "moonroad" | "hearts" | "zzz";
export type Mood = "happy" | "sleep" | "sad" | "wow";
/** One thing in a picture: its feet stand at (x, y) on a 320 by 200 page. Later things are drawn in front. */
export type Thing = {
  is: Creature | Prop;
  x: number;
  y: number;
  /** Size, 1 by default. */
  s?: number;
  flip?: boolean;
  mood?: Mood;
  /** Arms in the air. */
  up?: boolean;
  /** Colour of a hat, an umbrella or a boat. */
  hat?: string;
  tone?: string;
  hold?: Prop;
};
export type Scene = { bg: Backdrop; things: Thing[] };
export type Page = { en: string; ko: string; scene: Scene };
/** Option 0 is the right picture. They are shuffled when shown. */
export type PickQuestion = { options: [Page, Page, Page, Page] };
export type BookLevel = 1 | 2 | 3;
export type Book = {
  id: string;
  title: string;
  ko: string;
  level: BookLevel;
  /** Cloth colour of the cover. */
  cover: string;
  pages: Page[];
  picks: PickQuestion[];
  /** Sentences to say out loud. */
  say: { en: string; ko: string }[];
  /** Lesson that teaches the pattern the book repeats. */
  lesson: { courseId: CourseId; id: string };
};

export const LEVEL_NAME: Record<BookLevel, string> = { 1: "첫 그림책", 2: "이야기 그림책", 3: "긴 그림책" };
/** How fast each level is read. */
export const LEVEL_RATE: Record<BookLevel, number> = { 1: 0.75, 2: 0.8, 3: 0.85 };

const t = (is: Thing["is"], x: number, y: number, more: Omit<Thing, "is" | "x" | "y"> = {}): Thing => ({ is, x, y, ...more });
const at = (bg: Backdrop, ...things: Thing[]): Scene => ({ bg, things });
const page = (en: string, ko: string, scene: Scene): Page => ({ en, ko, scene });

const YELLOW = "#f2c230";
const RED = "#d8452f";
const BLUE = "#3f74b5";

/* ---------------- 1. Good Morning, Bear! ---------------- */

const morning: Page[] = [
  page("Good morning, Bear! Wake up!", "좋은 아침이야, 곰아! 일어나!", at("bedroom", t("bed", 165, 172, { s: 1.25 }), t("bear", 118, 146, { s: 1.05, mood: "sleep" }), t("zzz", 156, 74))),
  page("Bear washes his face.", "곰이 얼굴을 씻어요.", at("room", t("basin", 176, 172, { s: 1.3 }), t("bear", 118, 174, { s: 1.5 }))),
  page("Bear eats a red apple.", "곰이 빨간 사과를 먹어요.", at("room", t("bear", 130, 168, { s: 1.5, hold: "apple" }), t("table", 210, 180, { s: 1.1 }), t("apple", 200, 131), t("apple", 222, 131))),
  page("Bear puts on a yellow hat.", "곰이 노란 모자를 써요.", at("room", t("bear", 160, 176, { s: 1.65, hat: YELLOW, up: true }))),
  page("Bear meets his friend, Cat.", "곰이 친구 고양이를 만나요.", at("meadow", t("tree", 46, 150), t("bear", 128, 178, { s: 1.35, hat: YELLOW, up: true }), t("cat", 212, 178, { s: 1.2, up: true }))),
  page("They play with a ball. What a good day!", "둘이 공놀이를 해요. 정말 좋은 날이에요!", at("meadow", t("sun", 272, 48), t("bear", 82, 178, { s: 1.3, hat: YELLOW, up: true }), t("ball", 160, 104, { s: 1.4 }), t("cat", 236, 178, { s: 1.2, up: true }))),
];

/* ---------------- 2. Where Are You? ---------------- */

const seek: Page[] = [
  page("Rabbit closes her eyes. One, two, three!", "토끼가 눈을 감아요. 하나, 둘, 셋!", at("meadow", t("tree", 238, 156, { s: 1.3 }), t("rabbit", 150, 178, { s: 1.45, mood: "sleep" }))),
  page("Cat is behind the tree.", "고양이는 나무 뒤에 있어요.", at("meadow", t("cat", 186, 168), t("tree", 158, 172, { s: 1.6 }))),
  page("Duck is in the pond.", "오리는 연못 안에 있어요.", at("meadow", t("pond", 165, 174, { s: 1.5 }), t("duck", 165, 162, { s: 1.3 }))),
  page("Dog is under the table.", "강아지는 탁자 아래에 있어요.", at("room", t("dog", 160, 180, { s: 0.95 }), t("table", 160, 184, { s: 1.9 }))),
  page("Bear is behind a tiny flower. We can see you, Bear!", "곰은 아주 작은 꽃 뒤에 있어요. 곰아, 다 보여!", at("meadow", t("bear", 160, 172, { s: 1.75, mood: "sleep" }), t("flower", 160, 184, { s: 1.1 }))),
  page("Everyone laughs. Let's play again!", "모두 웃어요. 우리 또 놀자!", at("meadow", t("bear", 160, 164, { s: 1.35, up: true }), t("dog", 98, 172, { s: 1.15, up: true }), t("cat", 222, 172, { s: 1.15, up: true }), t("rabbit", 46, 182, { s: 1.1, up: true }), t("duck", 278, 182))),
];

/* ---------------- 3. The Big Umbrella ---------------- */

const under = (...friends: Thing[]) => [t("umbrella", 160, 178, { s: 2.1, tone: RED }), ...friends];
const umbrella: Page[] = [
  page("It is raining. Fox has a big red umbrella.", "비가 와요. 여우는 커다란 빨간 우산이 있어요.", at("rain", ...under(t("fox", 146, 178, { s: 1.15 })))),
  page("Rabbit is wet and cold. “Come in!” says Fox.", "토끼가 젖어서 추워요. “들어와!” 여우가 말해요.", at("rain", t("umbrella", 214, 178, { s: 1.9, tone: RED }), t("fox", 204, 178, { s: 1.15, up: true }), t("rabbit", 72, 178, { s: 1.1, mood: "sad" }))),
  page("Duck comes in, too. “I like rain, but I like friends more.”", "오리도 들어와요. “나는 비가 좋지만, 친구가 더 좋아.”", at("rain", ...under(t("fox", 160, 176, { s: 1.05 }), t("rabbit", 118, 180), t("duck", 204, 182)))),
  page("Then Bear comes. The umbrella is too small now!", "그때 곰이 와요. 이제 우산이 너무 작아요!", at("rain", ...under(t("fox", 150, 176), t("rabbit", 112, 180, { s: 0.95 }), t("duck", 178, 184, { s: 0.8 })), t("bear", 260, 178, { s: 1.45, mood: "wow" }))),
  page("Everyone stands close together. They are warm and happy.", "모두 꼭 붙어 서요. 따뜻하고 행복해요.", at("rain", ...under(t("bear", 178, 172, { s: 1.15 }), t("fox", 136, 176), t("rabbit", 106, 182, { s: 0.9 }), t("duck", 160, 188, { s: 0.75 })), t("hearts", 160, 60))),
  page("The rain stops. Look! A rainbow!", "비가 그쳐요. 저기 봐! 무지개야!", at("meadow", t("rainbow", 160, 140, { s: 1.4 }), t("rabbit", 70, 180, { up: true }), t("fox", 126, 178, { s: 1.1, up: true }), t("bear", 192, 178, { s: 1.25, up: true }), t("duck", 252, 182))),
];

/* ---------------- 4. The Moon and the Little Boat ---------------- */

const sailor = (x: number, y: number, more: Partial<Thing> = {}): Thing[] => [t("cat", x - 8, y - 8, { s: 0.95, ...more }), t("boat", x, y, { s: 1.3, tone: RED })];
const moon: Page[] = [
  page("Cat has a little boat. She can sail all day.", "고양이는 작은 배가 있어요. 하루 종일 배를 탈 수 있어요.", at("sea", t("sun", 262, 50), ...sailor(150, 158, { up: true }))),
  page("Now it is night. The sea is dark. Cat can't see her home.", "이제 밤이에요. 바다가 어두워요. 고양이는 집이 보이지 않아요.", at("nightsea", ...sailor(150, 160, { mood: "sad" }))),
  page("“Can you help me?” Cat asks the moon.", "“나를 도와줄 수 있어?” 고양이가 달에게 물어요.", at("nightsea", t("cloud", 262, 70, { tone: "#4d5c86" }), t("moon", 238, 62, { mood: "sleep" }), ...sailor(120, 160, { up: true, mood: "wow" }))),
  page("The moon shines. There is a bright road on the water.", "달이 빛나요. 물 위에 밝은 길이 생겨요.", at("nightsea", t("moon", 220, 58, { s: 1.25 }), t("moonroad", 220, 196), ...sailor(110, 164, { mood: "wow" }))),
  page("Cat follows the light. She can see her house!", "고양이가 빛을 따라가요. 집이 보여요!", at("nightsea", t("moon", 92, 50), t("moonroad", 150, 196, { s: 0.9 }), t("house", 258, 128, { s: 0.95 }), ...sailor(130, 164, { up: true }))),
  page("“Thank you, Moon. Good night!”", "“고마워, 달아. 잘 자!”", at("nightroom", t("moon", 246, 58, { s: 0.7 }), t("bed", 150, 174, { s: 1.25 }), t("cat", 103, 148, { mood: "sleep" }), t("hearts", 146, 80))),
];

/* ---------------- 5. The Slow Letter ---------------- */

const letter: Page[] = [
  page("In spring, Bear wrote a letter to Rabbit. “Please take it to her,” he said to Turtle.", "봄에 곰이 토끼에게 편지를 썼어요. “이걸 토끼에게 전해 줘.” 곰이 거북이에게 말했어요.", at("meadow", t("flower", 36, 170), t("flower", 290, 176), t("flower", 24, 188, { s: 1.2 }), t("bear", 108, 178, { s: 1.45, hold: "letter" }), t("turtle", 214, 180, { s: 1.2 }))),
  page("Turtle walked and walked. In summer, the sun was very hot.", "거북이는 걷고 또 걸었어요. 여름에는 해가 아주 뜨거웠어요.", at("meadow", t("sun", 236, 58, { s: 1.6 }), t("turtle", 140, 178, { s: 1.4, hold: "letter", mood: "sad" }))),
  page("In autumn, the leaves fell. Turtle did not stop.", "가을에는 나뭇잎이 떨어졌어요. 거북이는 멈추지 않았어요.", at("autumn", t("tree", 70, 160, { s: 1.35, tone: "#d9792b" }), t("leaves", 160, 120), t("turtle", 184, 180, { s: 1.4, hold: "letter" }))),
  page("In winter, Turtle finally knocked on Rabbit's door.", "겨울에 거북이가 드디어 토끼네 문을 두드렸어요.", at("snow", t("house", 218, 174, { s: 1.5 }), t("turtle", 164, 188, { s: 1.2, hold: "letter" }))),
  page("The letter said, “Come and see the spring flowers!” But it was snowing outside.", "편지에는 “봄꽃을 보러 와!”라고 쓰여 있었어요. 하지만 밖에는 눈이 내리고 있었어요.", at("snow", t("house", 262, 164, { s: 1.2 }), t("rabbit", 160, 180, { s: 1.45, hold: "letter", mood: "wow" }), t("turtle", 76, 182, { s: 1.15 }))),
  page("Rabbit laughed. “Let's go together. We will be there in spring!”", "토끼가 웃었어요. “같이 가자. 우리는 봄에 도착할 거야!”", at("snow", t("rabbit", 122, 180, { s: 1.4, up: true }), t("turtle", 212, 182, { s: 1.4 }), t("hearts", 168, 72))),
];

/* ---------------- 6. The Seed That Waited ---------------- */

const seed: Page[] = [
  page("Dog planted a tiny seed. “It will be a big flower,” he said.", "강아지가 작은 씨앗을 심었어요. “커다란 꽃이 될 거야.” 강아지가 말했어요.", at("meadow", t("dog", 118, 176, { s: 1.4 }), t("mound", 206, 178, { s: 1.3 }))),
  page("He watered it every day, but nothing happened.", "날마다 물을 주었지만 아무 일도 일어나지 않았어요.", at("meadow", t("dog", 104, 176, { s: 1.4, mood: "sad" }), t("can", 164, 142, { s: 1.4 }), t("mound", 218, 178, { s: 1.3 }))),
  page("“Maybe it is sleeping,” said Cat. So Dog read it a story.", "“자고 있나 봐.” 고양이가 말했어요. 그래서 강아지는 씨앗에게 이야기를 읽어 주었어요.", at("meadow", t("dog", 92, 176, { s: 1.35, hold: "book" }), t("mound", 174, 180, { s: 1.3 }), t("cat", 250, 176, { s: 1.25 }))),
  page("Winter came. Snow covered the ground, and Dog waited.", "겨울이 왔어요. 눈이 땅을 덮었고, 강아지는 기다렸어요.", at("snow", t("dog", 160, 178, { s: 1.45, hat: RED }))),
  page("One warm morning, Dog saw a small green sprout.", "어느 따뜻한 아침, 강아지는 작은 초록 새싹을 보았어요.", at("meadow", t("sun", 266, 50), t("dog", 112, 176, { s: 1.4, mood: "wow", up: true }), t("mound", 206, 180, { s: 1.3 }), t("sprout", 206, 170, { s: 1.3 }))),
  page("By summer, the flower was taller than Dog. “Good things take time,” he smiled.", "여름이 되자 꽃은 강아지보다 더 커졌어요. “좋은 일에는 시간이 걸려.” 강아지가 미소 지었어요.", at("meadow", t("sunflower", 212, 178, { s: 1.55 }), t("dog", 120, 178, { s: 1.35, up: true }))),
];

/** The right picture first, then three that differ in one thing the sentence says. */
const pick = (...options: [Page, Page, Page, Page]): PickQuestion => ({ options });

export const BOOKS: Book[] = [
  {
    id: "morning",
    title: "Good Morning, Bear!",
    ko: "좋은 아침이야, 곰아!",
    level: 1,
    cover: "#e2a13a",
    pages: morning,
    lesson: { courseId: "english", id: "en-3" },
    picks: [
      pick(
        morning[2],
        page("Bear eats hot soup.", "곰이 뜨거운 수프를 먹어요.", at("room", t("bear", 118, 176, { s: 1.5 }), t("table", 206, 182, { s: 1.3 }), t("soup", 206, 126, { s: 1.4 }))),
        page("Bear plays with a ball.", "곰이 공놀이를 해요.", at("room", t("bear", 120, 176, { s: 1.5, up: true }), t("ball", 214, 120, { s: 1.6 }))),
        page("Cat eats a red apple.", "고양이가 빨간 사과를 먹어요.", at("room", t("cat", 160, 176, { s: 1.5, hold: "apple" }))),
      ),
      pick(
        morning[3],
        page("Bear puts on a red hat.", "곰이 빨간 모자를 써요.", at("room", t("bear", 160, 176, { s: 1.65, hat: RED, up: true }))),
        page("Cat puts on a yellow hat.", "고양이가 노란 모자를 써요.", at("room", t("cat", 160, 176, { s: 1.65, hat: YELLOW, up: true }))),
        page("Bear reads a book.", "곰이 책을 읽어요.", at("room", t("bear", 160, 176, { s: 1.65, hold: "book" }))),
      ),
      pick(
        page("Bear is sleeping in his bed.", "곰이 침대에서 자고 있어요.", morning[0].scene),
        morning[1],
        page("Cat is sleeping in her bed.", "고양이가 침대에서 자고 있어요.", at("bedroom", t("bed", 165, 172, { s: 1.25 }), t("cat", 118, 146, { s: 1.05, mood: "sleep" }), t("zzz", 156, 74))),
        page("Bear is standing by his bed.", "곰이 침대 옆에 서 있어요.", at("bedroom", t("bed", 200, 172, { s: 1.15 }), t("bear", 74, 180, { s: 1.35 }))),
      ),
      pick(
        page("They play with a ball.", "둘이 공놀이를 해요.", morning[5].scene),
        page("They read a book.", "둘이 책을 읽어요.", at("meadow", t("sun", 272, 48), t("bear", 112, 178, { s: 1.35, hat: YELLOW, hold: "book" }), t("cat", 216, 178, { s: 1.2 }))),
        page("They eat apples.", "둘이 사과를 먹어요.", at("meadow", t("sun", 272, 48), t("bear", 104, 178, { s: 1.35, hat: YELLOW, hold: "apple" }), t("cat", 208, 178, { s: 1.2, hold: "apple" }))),
        page("They are sleeping.", "둘이 자고 있어요.", at("meadow", t("sun", 272, 48), t("bear", 112, 178, { s: 1.35, hat: YELLOW, mood: "sleep" }), t("cat", 200, 178, { s: 1.2, mood: "sleep" }), t("zzz", 160, 84))),
      ),
    ],
    say: [
      { en: "Good morning!", ko: "좋은 아침이야!" },
      { en: "Bear eats a red apple.", ko: "곰이 빨간 사과를 먹어요." },
      { en: "What a good day!", ko: "정말 좋은 날이에요!" },
    ],
  },
  {
    id: "seek",
    title: "Where Are You?",
    ko: "어디 있니?",
    level: 1,
    cover: "#5b9c6b",
    pages: seek,
    lesson: { courseId: "english-talk", id: "et-3" },
    picks: [
      pick(
        seek[1],
        page("Cat is in front of the tree.", "고양이는 나무 앞에 있어요.", at("meadow", t("tree", 158, 164, { s: 1.6 }), t("cat", 158, 184, { s: 1.35 }))),
        page("Cat is behind the box.", "고양이는 상자 뒤에 있어요.", at("meadow", t("cat", 160, 162, { s: 1.35 }), t("box", 160, 184, { s: 1.5 }))),
        page("Dog is behind the tree.", "강아지는 나무 뒤에 있어요.", at("meadow", t("dog", 187, 168), t("tree", 158, 172, { s: 1.6 }))),
      ),
      pick(
        seek[2],
        page("Duck is next to the pond.", "오리는 연못 옆에 있어요.", at("meadow", t("pond", 200, 172, { s: 1.35 }), t("duck", 68, 178, { s: 1.3 }))),
        page("Duck is on the box.", "오리는 상자 위에 있어요.", at("meadow", t("box", 160, 184, { s: 1.5 }), t("duck", 160, 128, { s: 1.3 }))),
        page("Duck is in the boat.", "오리는 배 안에 있어요.", at("sea", t("duck", 152, 148, { s: 1.2 }), t("boat", 160, 164, { s: 1.4, tone: BLUE }))),
      ),
      pick(
        seek[3],
        page("Dog is on the table.", "강아지는 탁자 위에 있어요.", at("room", t("table", 160, 184, { s: 1.4 }), t("dog", 160, 124, { s: 1.05 }))),
        page("Dog is next to the table.", "강아지는 탁자 옆에 있어요.", at("room", t("table", 212, 182, { s: 1.5 }), t("dog", 82, 180, { s: 1.35 }))),
        page("Cat is under the table.", "고양이는 탁자 아래에 있어요.", at("room", t("cat", 160, 180, { s: 0.95 }), t("table", 160, 184, { s: 1.9 }))),
      ),
      pick(
        page("Bear is behind a tiny flower.", "곰은 아주 작은 꽃 뒤에 있어요.", seek[4].scene),
        page("Bear is behind a big box.", "곰은 커다란 상자 뒤에 있어요.", at("meadow", t("bear", 160, 156, { s: 1.6 }), t("box", 160, 186, { s: 2 }))),
        page("Rabbit is behind a tiny flower.", "토끼는 아주 작은 꽃 뒤에 있어요.", at("meadow", t("rabbit", 160, 172, { s: 1.6, mood: "sleep" }), t("flower", 160, 184, { s: 1.1 }))),
        page("Bear is under a big tree.", "곰은 커다란 나무 아래에 있어요.", at("meadow", t("tree", 160, 168, { s: 1.9 }), t("bear", 226, 182, { s: 1.1 }))),
      ),
    ],
    say: [
      { en: "Where are you?", ko: "어디 있니?" },
      { en: "Cat is behind the tree.", ko: "고양이는 나무 뒤에 있어요." },
      { en: "Let's play again!", ko: "우리 또 놀자!" },
    ],
  },
  {
    id: "umbrella",
    title: "The Big Umbrella",
    ko: "커다란 우산",
    level: 2,
    cover: "#c8503c",
    pages: umbrella,
    lesson: { courseId: "english-talk", id: "et-5" },
    picks: [
      pick(
        umbrella[0],
        page("It is raining. Fox has a small blue umbrella.", "비가 와요. 여우는 작은 파란 우산이 있어요.", at("rain", t("umbrella", 160, 178, { s: 1.35, tone: BLUE }), t("fox", 150, 178, { s: 1.15 }))),
        page("It is sunny. Fox has a big red ball.", "해가 나요. 여우는 커다란 빨간 공이 있어요.", at("meadow", t("sun", 262, 50), t("fox", 120, 178, { s: 1.4 }), t("ball", 206, 160, { s: 2.2 }))),
        page("It is snowing. Fox has a big red umbrella.", "눈이 와요. 여우는 커다란 빨간 우산이 있어요.", at("snow", ...under(t("fox", 146, 178, { s: 1.15 })))),
      ),
      pick(
        page("Rabbit is wet and cold.", "토끼가 젖어서 추워요.", at("rain", t("rabbit", 160, 178, { s: 1.5, mood: "sad" }))),
        page("Rabbit is dry and warm.", "토끼가 보송보송하고 따뜻해요.", at("room", t("rabbit", 160, 178, { s: 1.5 }), t("hearts", 160, 60))),
        page("Rabbit is hot.", "토끼가 더워요.", at("meadow", t("sun", 226, 60, { s: 1.6 }), t("rabbit", 120, 178, { s: 1.5, mood: "sad" }))),
        page("Bear is wet and cold.", "곰이 젖어서 추워요.", at("rain", t("bear", 160, 178, { s: 1.5, mood: "sad" }))),
      ),
      pick(
        page("The umbrella is too small now!", "이제 우산이 너무 작아요!", umbrella[3].scene),
        page("The hat is too small!", "모자가 너무 작아요!", at("rain", t("bear", 160, 178, { s: 1.6, hat: YELLOW, mood: "wow" }))),
        page("The box is too small!", "상자가 너무 작아요!", at("room", t("bear", 160, 164, { s: 1.6, mood: "wow" }), t("box", 160, 184))),
        page("The umbrella is big and empty.", "우산이 크고 텅 비어 있어요.", at("rain", ...under())),
      ),
      pick(
        umbrella[5],
        page("The rain stops. Look! The moon!", "비가 그쳐요. 저기 봐! 달이야!", at("nightsea", t("moon", 220, 60, { s: 1.4 }), t("boat", 110, 164, { s: 1.4, tone: RED }))),
        page("The rain does not stop.", "비가 그치지 않아요.", at("rain", t("fox", 110, 178, { s: 1.2, mood: "sad" }), t("bear", 200, 178, { s: 1.3, mood: "sad" }))),
        page("The snow stops. Look! A flower!", "눈이 그쳐요. 저기 봐! 꽃이야!", at("snow", t("fox", 110, 178, { s: 1.4, up: true }), t("flower", 208, 180, { s: 2 }))),
      ),
    ],
    say: [
      { en: "It is raining.", ko: "비가 와요." },
      { en: "Come in!", ko: "들어와!" },
      { en: "Look! A rainbow!", ko: "저기 봐! 무지개야!" },
    ],
  },
  {
    id: "moon",
    title: "The Moon and the Little Boat",
    ko: "달과 작은 배",
    level: 2,
    cover: "#3d5688",
    pages: moon,
    lesson: { courseId: "english", id: "en-7" },
    picks: [
      pick(
        page("Cat has a little boat.", "고양이는 작은 배가 있어요.", moon[0].scene),
        page("Cat has a little house.", "고양이는 작은 집이 있어요.", at("meadow", t("house", 208, 172, { s: 1.4 }), t("cat", 96, 180, { s: 1.35 }))),
        page("Dog has a little boat.", "강아지는 작은 배가 있어요.", at("sea", t("sun", 262, 50), t("dog", 142, 150, { s: 0.95, up: true }), t("boat", 150, 158, { s: 1.3, tone: RED }))),
        page("Cat has a big ball.", "고양이는 커다란 공이 있어요.", at("meadow", t("cat", 110, 180, { s: 1.35 }), t("ball", 206, 160, { s: 2.4 }))),
      ),
      pick(
        page("It is night. The sea is dark.", "밤이에요. 바다가 어두워요.", moon[1].scene),
        page("It is day. The sea is blue.", "낮이에요. 바다가 파래요.", at("sea", t("sun", 232, 56, { s: 1.3 }), ...sailor(130, 160))),
        page("It is night. Cat is in bed.", "밤이에요. 고양이는 침대에 있어요.", moon[5].scene),
        page("It is raining on the hill.", "언덕에 비가 와요.", at("rain", t("cat", 160, 178, { s: 1.4, mood: "sad" }))),
      ),
      pick(
        moon[3],
        page("The sun shines on the water.", "해가 물 위를 비춰요.", at("sea", t("sun", 210, 58, { s: 1.5 }), ...sailor(110, 164))),
        page("The moon is behind a cloud.", "달이 구름 뒤에 있어요.", at("nightsea", t("moon", 214, 60, { s: 1.2, mood: "sleep" }), t("cloud", 226, 80, { s: 1.7, tone: "#4d5c86" }), ...sailor(110, 164, { mood: "sad" }))),
        page("There is a rainbow over the sea.", "바다 위에 무지개가 떠 있어요.", at("sea", t("rainbow", 170, 112, { s: 1.2 }), ...sailor(150, 164, { up: true }))),
      ),
      pick(
        page("She can see her house!", "집이 보여요!", moon[4].scene),
        page("She can't see her house.", "집이 보이지 않아요.", at("nightsea", t("cloud", 250, 110, { s: 1.8, tone: "#4d5c86" }), ...sailor(120, 164, { mood: "sad" }))),
        page("She can see her friend, Duck!", "친구 오리가 보여요!", at("sea", ...sailor(110, 160, { up: true }), t("duck", 246, 164, { s: 1.2, flip: true }))),
        page("She is in her house.", "고양이는 집 안에 있어요.", at("room", t("cat", 130, 178, { s: 1.5 }), t("table", 226, 182, { s: 1.1 }))),
      ),
    ],
    say: [
      { en: "Can you help me?", ko: "나를 도와줄 수 있어?" },
      { en: "She can see her house!", ko: "집이 보여요!" },
      { en: "Thank you. Good night!", ko: "고마워. 잘 자!" },
    ],
  },
  {
    id: "letter",
    title: "The Slow Letter",
    ko: "느린 편지",
    level: 3,
    cover: "#8a5f96",
    pages: letter,
    lesson: { courseId: "english", id: "en-4" },
    picks: [
      pick(
        page("Bear wrote a letter to Rabbit.", "곰이 토끼에게 편지를 썼어요.", at("meadow", t("bear", 110, 178, { s: 1.5, hold: "letter" }), t("table", 214, 182, { s: 1.2 }), t("letter", 214, 134))),
        page("Bear read a book to Rabbit.", "곰이 토끼에게 책을 읽어 주었어요.", at("meadow", t("bear", 110, 178, { s: 1.5, hold: "book" }), t("rabbit", 222, 178, { s: 1.25 }))),
        page("Bear gave an apple to Rabbit.", "곰이 토끼에게 사과를 주었어요.", at("meadow", t("bear", 110, 178, { s: 1.5 }), t("rabbit", 212, 178, { s: 1.25, up: true, hold: "apple" }))),
        page("Bear planted a flower.", "곰이 꽃을 심었어요.", at("meadow", t("bear", 110, 178, { s: 1.5 }), t("flower", 216, 180, { s: 2 }))),
      ),
      pick(
        page("In summer, the sun was very hot.", "여름에는 해가 아주 뜨거웠어요.", letter[1].scene),
        page("In summer, it rained a lot.", "여름에는 비가 많이 왔어요.", at("rain", t("turtle", 160, 180, { s: 1.5, hold: "letter" }))),
        page("In winter, it was very cold.", "겨울에는 아주 추웠어요.", at("snow", t("turtle", 160, 180, { s: 1.5, hold: "letter", mood: "sad" }))),
        page("At night, the moon was very bright.", "밤에는 달이 아주 밝았어요.", at("nightsea", t("moon", 226, 62, { s: 1.5 }), t("moonroad", 226, 196))),
      ),
      pick(
        page("In autumn, the leaves fell.", "가을에는 나뭇잎이 떨어졌어요.", letter[2].scene),
        page("In spring, the flowers opened.", "봄에는 꽃이 피었어요.", at("meadow", t("tree", 70, 160, { s: 1.35 }), t("flower", 130, 170, { s: 1.4 }), t("flower", 92, 188, { s: 1.4 }), t("flower", 280, 184, { s: 1.4 }), t("turtle", 190, 180, { s: 1.4, hold: "letter" }))),
        page("In winter, the snow fell.", "겨울에는 눈이 내렸어요.", at("snow", t("bush", 76, 170, { s: 1.4, tone: "#e6eef3" }), t("turtle", 190, 180, { s: 1.4, hold: "letter" }))),
        page("Turtle fell asleep under the tree.", "거북이가 나무 아래에서 잠들었어요.", at("meadow", t("tree", 80, 164, { s: 1.6 }), t("turtle", 184, 180, { s: 1.4, mood: "sleep" }), t("zzz", 236, 118))),
      ),
      pick(
        page("Turtle knocked on Rabbit's door.", "거북이가 토끼네 문을 두드렸어요.", letter[3].scene),
        page("Turtle went home by boat.", "거북이가 배를 타고 집에 갔어요.", at("sea", t("turtle", 156, 150, { s: 1.05 }), t("boat", 160, 164, { s: 1.45, tone: BLUE }))),
        page("Turtle sat by the pond.", "거북이가 연못가에 앉아 있었어요.", at("meadow", t("pond", 208, 172, { s: 1.35 }), t("turtle", 78, 182, { s: 1.35 }))),
        page("Rabbit opened a big box.", "토끼가 커다란 상자를 열었어요.", at("snow", t("rabbit", 104, 180, { s: 1.4, up: true, mood: "wow" }), t("box", 210, 182, { s: 1.6 }))),
      ),
    ],
    say: [
      { en: "Turtle did not stop.", ko: "거북이는 멈추지 않았어요." },
      { en: "Come and see the spring flowers!", ko: "봄꽃을 보러 와!" },
      { en: "Let's go together.", ko: "같이 가자." },
    ],
  },
  {
    id: "seed",
    title: "The Seed That Waited",
    ko: "기다린 씨앗",
    level: 3,
    cover: "#6f8f3a",
    pages: seed,
    lesson: { courseId: "english", id: "en-6" },
    picks: [
      pick(
        page("He watered it every day.", "날마다 물을 주었어요.", seed[1].scene),
        page("He read it a story.", "이야기를 읽어 주었어요.", at("meadow", t("dog", 110, 176, { s: 1.4, hold: "book" }), t("mound", 206, 178, { s: 1.3 }))),
        page("He washed his face every day.", "날마다 얼굴을 씻었어요.", at("room", t("basin", 190, 172, { s: 1.3 }), t("dog", 124, 174, { s: 1.5 }))),
        page("He played with a ball every day.", "날마다 공놀이를 했어요.", at("meadow", t("dog", 110, 176, { s: 1.4, up: true }), t("ball", 206, 112, { s: 1.6 }))),
      ),
      pick(
        page("Snow covered the ground, and Dog waited.", "눈이 땅을 덮었고, 강아지는 기다렸어요.", seed[3].scene),
        page("Leaves covered the ground, and Dog waited.", "나뭇잎이 땅을 덮었고, 강아지는 기다렸어요.", at("autumn", t("leaves", 160, 120), t("dog", 160, 178, { s: 1.45, hat: RED }))),
        page("Snow covered the ground, and Cat waited.", "눈이 땅을 덮었고, 고양이는 기다렸어요.", at("snow", t("cat", 160, 178, { s: 1.45, hat: RED }))),
        page("It rained, and Dog waited.", "비가 왔고, 강아지는 기다렸어요.", at("rain", t("dog", 160, 178, { s: 1.45, hat: RED }))),
      ),
      pick(
        page("Dog saw a small green sprout.", "강아지는 작은 초록 새싹을 보았어요.", seed[4].scene),
        page("Dog saw a red apple.", "강아지는 빨간 사과를 보았어요.", at("meadow", t("sun", 266, 50), t("dog", 112, 176, { s: 1.4, mood: "wow", up: true }), t("apple", 206, 180, { s: 1.8 }))),
        page("Dog saw a big rainbow.", "강아지는 커다란 무지개를 보았어요.", at("meadow", t("rainbow", 190, 140, { s: 1.3 }), t("dog", 100, 178, { s: 1.4, mood: "wow", up: true }))),
        page("Dog saw a small duck.", "강아지는 작은 오리를 보았어요.", at("meadow", t("sun", 266, 50), t("dog", 112, 176, { s: 1.4, mood: "wow", up: true }), t("duck", 214, 180, { flip: true }))),
      ),
      pick(
        page("The flower was taller than Dog.", "꽃은 강아지보다 더 컸어요.", seed[5].scene),
        page("The flower was smaller than Dog.", "꽃은 강아지보다 더 작았어요.", at("meadow", t("dog", 120, 178, { s: 1.6 }), t("sunflower", 214, 180, { s: 0.65 }))),
        page("The house was taller than Dog.", "집은 강아지보다 더 컸어요.", at("meadow", t("house", 212, 174, { s: 1.7 }), t("dog", 96, 180, { s: 1.2 }))),
        page("Bear was taller than Dog.", "곰은 강아지보다 더 컸어요.", at("meadow", t("bear", 206, 180, { s: 1.95 }), t("dog", 108, 180, { s: 1.15 }))),
      ),
    ],
    say: [
      { en: "It will be a big flower.", ko: "커다란 꽃이 될 거야." },
      { en: "Maybe it is sleeping.", ko: "자고 있나 봐." },
      { en: "Good things take time.", ko: "좋은 일에는 시간이 걸려." },
    ],
  },
];

/** Three stars for getting every picture right the first time; reading to the end is always worth one. */
export const bookStars = (right: number, of: number) => (right >= of ? 3 : right >= of - 1 ? 2 : 1);

/** The same question in words, so a missed one can come back as a review monster. */
export function asQuiz({ options }: PickQuestion): QuizQuestion {
  const [ok] = options;
  return { q: `그림책 나무에서 들은 문장이에요. 무슨 뜻일까요?\n${ok.en}`, choices: options.map((o) => o.ko), answer: 0, explain: `${ok.en} = ${ok.ko}` };
}
