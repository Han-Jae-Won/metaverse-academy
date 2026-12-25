import type { FieldMission, Step } from "./fieldMissions";

/**
 * The village story "꺼진 등대": the lighthouse went dark and Captain Nora cannot find the harbour.
 * Seven chapters, one after another. In each a villager asks for help; the student solves it with English or
 * Python from the lessons, and some then send them off to one of the games on the island.
 * Words, puzzles and order live here. Nothing here depends on the browser, so it can be tested.
 */
export type VillagerId = "bori" | "haesol" | "finn" | "daon" | "olivia" | "nora";
export type Villager = {
  id: VillagerId;
  name: string;
  job: string;
  emoji: string;
  zone: "village" | "park";
  at: [number, number];
  /** Where you stand to talk. Beside the villager and on the camera's side, so both of you are seen. */
  spot: [number, number];
  /** What they say when they have nothing for you to do. */
  idle: Line;
};
/** Villagers from abroad speak English, with the Korean one tap away. */
export type Line = { en?: string; ko: string };

export type ErrandKind = "fish" | "sheep" | "play" | "bottle";
export type Errand = {
  kind: ErrandKind;
  /** What to do, in a few words. */
  todo: string;
  /** Button that takes you there. */
  go: string;
  /** Said when it is done. */
  found: string;
  ask: Line[];
};
export type Chapter = {
  id: string;
  giver: VillagerId;
  kind: "english" | "python";
  title: string;
  emoji: string;
  opening: Line[];
  /** Who speaks in the puzzles, when that is not the villager. */
  host?: { name: string; emoji: string };
  lessons: FieldMission["lesson"][];
  steps: Step[];
  errand?: Errand;
  closing: Line[];
};

export const STORY_TITLE = "꺼진 등대";
export const CHAPTER_REWARD = 30;
export const STORY_BONUS = 100;
/** Finishing this chapter lights the lighthouse for good, and the one after it brings the captain. */
export const LIGHT_CHAPTER = "signal";

export const VILLAGERS: Villager[] = [
  {
    id: "bori",
    name: "보리",
    job: "우체부",
    emoji: "📮",
    zone: "village",
    at: [-3.6, 11.9],
    spot: [-2.3, 13.4],
    idle: { ko: "편지는 언제나 반가워! 바다에 떠다니는 유리병 편지도 읽어 봤니?" },
  },
  {
    id: "haesol",
    name: "해솔 할아버지",
    job: "등대지기",
    emoji: "👴",
    zone: "village",
    at: [-21.6, -61.4],
    spot: [-20.3, -59.8],
    idle: { ko: "등대는 말이다, 바다에서 보면 마을의 인사란다." },
  },
  {
    id: "finn",
    name: "핀",
    job: "낚시꾼",
    emoji: "🎣",
    zone: "village",
    at: [34.9, 14.3],
    spot: [33.7, 15.9],
    idle: { en: "The fish are different at night. Come back later!", ko: "밤에는 다른 물고기가 나와. 나중에 또 와!" },
  },
  {
    id: "daon",
    name: "다온",
    job: "가게 주인",
    emoji: "🧺",
    zone: "village",
    at: [-22.6, 41.4],
    spot: [-21.3, 42.9],
    idle: { ko: "어서 와! 장부 정리는 딕셔너리로 하니까 정말 편해." },
  },
  {
    id: "olivia",
    name: "올리비아",
    job: "놀이섬 코치",
    emoji: "🤸",
    zone: "park",
    at: [-4.2, 116],
    spot: [-2.6, 114.8],
    idle: { en: "Practice makes perfect. Let's play!", ko: "연습하면 완벽해져. 같이 놀자!" },
  },
  {
    id: "nora",
    name: "노라 선장",
    job: "선장",
    emoji: "🧭",
    zone: "village",
    at: [4, -70.6],
    spot: [2.7, -69],
    idle: { en: "I can see your lighthouse from far away. Thank you!", ko: "멀리서도 너희 등대가 보여. 고마워!" },
  },
];
export const villagerOf = (id: VillagerId) => VILLAGERS.find((v) => v.id === id)!;

const MORSE = { A: ".-", H: "....", I: "..", N: "-.", O: "---", R: ".-." };

export const CHAPTERS: Chapter[] = [
  {
    id: "letter",
    giver: "bori",
    kind: "english",
    title: "바다에서 온 편지",
    emoji: "✉️",
    opening: [
      { ko: "큰일이야! 바다에서 급한 편지가 왔는데 온통 영어라서 읽을 수가 없어." },
      { ko: "영어를 배우는 너라면 읽을 수 있지? 나 대신 읽고 답장도 써 줘." },
    ],
    host: { name: "편지", emoji: "✉️" },
    lessons: [
      { courseId: "english", id: "en-4" },
      { courseId: "english", id: "en-6" },
    ],
    steps: [
      {
        kind: "choose",
        says: { en: "Dear friends, my name is Nora. I am the captain of a small ship.", ko: "" },
        goal: "누가 보낸 편지인가요?",
        options: [
          { text: "작은 배의 선장 노라" },
          { text: "작은 배를 만드는 노라", why: "captain은 배를 이끄는 '선장'이에요." },
          { text: "커다란 배의 선장 노라", why: "small은 '작은'이에요. '커다란'은 big이에요." },
        ],
      },
      {
        kind: "choose",
        says: { en: "Last night I saw your village, but the lighthouse was dark. I couldn't find the harbor.", ko: "" },
        goal: "어젯밤 노라 선장에게 무슨 일이 있었나요?",
        options: [
          { text: "등대가 꺼져 있어서 항구를 못 찾았어요" },
          { text: "등대가 너무 밝아서 눈이 부셨어요", why: "dark는 '어두운'이에요. 등대에 불이 없었어요." },
          { text: "항구에 왔지만 마을에 아무도 없었어요", why: "couldn't find는 '찾지 못했다'예요. 항구에 오지 못했어요." },
        ],
      },
      {
        kind: "build",
        says: { en: "I am still at sea. Can you help me?", ko: "나는 아직 바다에 있어요. 도와줄 수 있나요?" },
        goal: "'걱정 마세요. 우리가 등대를 고칠게요.'라고 답장을 쓰세요.",
        answer: ["Don't worry.", "We", "will", "fix", "the lighthouse"],
        extra: ["fixed", "was"],
        hint: "앞으로 하겠다는 약속은 will + 동사원형으로 말해요.",
      },
    ],
    closing: [
      { ko: "등대가 꺼져서 배가 못 들어온 거였구나! 답장은 내가 바로 부칠게." },
      { ko: "북쪽 바닷가 등대에 해솔 할아버지가 계셔. 무슨 일인지 여쭤봐 줘." },
    ],
  },
  {
    id: "lamp",
    giver: "haesol",
    kind: "python",
    title: "등대는 왜 꺼졌을까",
    emoji: "🔧",
    opening: [
      { ko: "허허, 왔구나. 지난 폭풍 뒤로 등대에 불이 안 들어온단다." },
      { ko: "이 등대는 파이썬으로 움직이는데 내 눈이 침침해서 코드가 안 보여. 네가 좀 살펴 다오." },
    ],
    lessons: [
      { courseId: "python", id: "py-2" },
      { courseId: "python", id: "py-3" },
    ],
    steps: [
      {
        kind: "code",
        title: "기름은 며칠 밤이나 갈까",
        story: "남은 기름(리터)이 oil에 들어 있어요. 하룻밤에 3리터를 쓸 때, 며칠 밤을 켤 수 있는지 출력하세요.",
        starter: "nights = oil ___ 3\nprint(nights)",
        cases: [
          { vars: { oil: 10 }, expect: "3" },
          { vars: { oil: 21 }, expect: "7" },
          { vars: { oil: 2 }, expect: "0" },
        ],
        hint: "나눗셈의 몫만 구하는 기호는 / 를 두 번 써요.",
        success: "기름이 얼마나 가는지 알아냈어요.",
      },
      {
        kind: "code",
        title: "고장 난 곳 찾기",
        story: "톱니 수는 gears, 기름은 oil이에요. 톱니가 4개보다 적으면 \"톱니 부족\", 그렇지 않고 기름이 3보다 적으면 \"기름 부족\", 둘 다 괜찮으면 \"정상\"을 출력하세요.",
        starter: 'if gears < 4:\n    print("톱니 부족")\n___ oil < 3:\n    print("기름 부족")\n___:\n    print("정상")',
        cases: [
          { vars: { gears: 3, oil: 9 }, expect: "톱니 부족" },
          { vars: { gears: 4, oil: 2 }, expect: "기름 부족" },
          { vars: { gears: 4, oil: 9 }, expect: "정상" },
        ],
        hint: "'그렇지 않고 만약'은 elif, '모두 아니면'은 else예요.",
        success: "점검 결과가 나왔어요. 톱니 부족!",
      },
    ],
    closing: [
      { ko: "톱니 하나가 빠졌구나! 폭풍이 불던 날 연못 쪽으로 데굴데굴 굴러가더니 그거였어." },
      { ko: "연못에 핀이라는 낚시꾼이 있단다. 영어로만 말하니 네가 물어봐 주렴." },
    ],
  },
  {
    id: "gear",
    giver: "finn",
    kind: "english",
    title: "연못에 빠진 톱니",
    emoji: "⚙️",
    opening: [{ en: "Oh, hello! Be quiet, please. The fish are sleeping.", ko: "아, 안녕! 조용히 해 줘. 물고기들이 자고 있어." }],
    lessons: [
      { courseId: "english-talk", id: "et-2" },
      { courseId: "english", id: "en-7" },
    ],
    steps: [
      {
        kind: "choose",
        says: { en: "I'm Finn. What are you doing here?", ko: "나는 핀이야. 여기서 뭐 하고 있어?" },
        goal: "톱니를 찾고 있다고 말하세요. (gear: 톱니)",
        options: [
          { text: "I'm looking for a gear." },
          { text: "I look like a gear.", why: "'저는 톱니처럼 생겼어요'라는 말이에요. 핀이 고개를 갸웃해요!" },
          { text: "I'm looking at a gear.", why: "look at은 '바라보다'예요. '찾다'는 look for예요." },
        ],
      },
      {
        kind: "choose",
        says: { en: "A gear? I saw something shiny in the pond yesterday.", ko: "" },
        goal: "핀은 어제 무엇을 봤나요?",
        options: [
          { text: "연못 속에서 반짝이는 것" },
          { text: "연못 속에서 아주 큰 물고기", why: "something shiny는 '반짝이는 무언가'예요." },
          { text: "연못 옆에서 반짝이는 것", why: "in the pond는 '연못 속에서'예요. '옆에서'는 next to예요." },
        ],
      },
      {
        kind: "build",
        says: { en: "Maybe it's your gear. But it's deep in the water.", ko: "네 톱니일지도 몰라. 그런데 물속 깊이 있어." },
        goal: "'여기서 낚시해도 될까요?'라고 물어보세요.",
        answer: ["Can", "I", "fish", "here"],
        extra: ["fishing", "am"],
        hint: "허락을 구할 때는 Can I + 동사원형으로 물어요.",
      },
    ],
    errand: {
      kind: "fish",
      todo: "연못에서 무엇이든 한 번 낚기",
      go: "🎣 낚시터로 가기",
      found: "낚싯줄에 톱니가 함께 걸려 올라왔어요!",
      ask: [{ en: "Of course! Catch anything once. The gear may come up with it.", ko: "물론이지! 뭐든 한 번만 낚아 봐. 톱니가 같이 올라올지도 몰라." }],
    },
    closing: [
      { en: "Wow, you caught the gear! You are really good at fishing.", ko: "와, 톱니를 낚았네! 너 낚시 정말 잘한다." },
      { en: "Now you need oil. Go to the market and ask Daon.", ko: "이제 기름이 필요하겠다. 시장에 가서 다온에게 물어봐." },
    ],
  },
  {
    id: "market",
    giver: "daon",
    kind: "python",
    title: "뒤죽박죽 가게 장부",
    emoji: "🧾",
    opening: [
      { ko: "등대 기름? 당연히 줘야지! 그런데 폭풍에 장부가 뒤죽박죽이 됐어." },
      { ko: "장부만 다시 돌아가게 해 주면 바로 찾아 줄게." },
    ],
    lessons: [
      { courseId: "python", id: "py-6" },
      { courseId: "python", id: "py-7" },
    ],
    steps: [
      {
        kind: "code",
        title: "모두 얼마일까",
        story: "손님이 고른 물건값이 prices 리스트에 들어 있어요. 모두 더한 값을 출력하세요.",
        starter: "total = ___(prices)\nprint(total)",
        cases: [
          { vars: { prices: [12, 5, 8] }, expect: "25" },
          { vars: { prices: [30, 20] }, expect: "50" },
          { vars: { prices: [7] }, expect: "7" },
        ],
        hint: "리스트의 합을 구하는 함수 이름은 세 글자예요. s로 시작해요.",
        success: "계산대가 다시 움직여요!",
      },
      {
        kind: "code",
        title: "장부에서 물건 찾기",
        story: "shop은 물건 이름과 값을 적은 딕셔너리예요. item의 값을 출력하고, 장부에 없는 물건이면 \"없음\"을 출력하세요.",
        starter: "print(shop.get(___, ___))",
        cases: [
          { vars: { shop: { 기름: 12, 밧줄: 5 }, item: "기름" }, expect: "12" },
          { vars: { shop: { 기름: 12, 밧줄: 5 }, item: "밧줄" }, expect: "5" },
          { vars: { shop: { 기름: 12, 밧줄: 5 }, item: "심지" }, expect: "없음" },
        ],
        hint: 'get(찾을 키, 없을 때 쓸 값) 순서로 넣어요. 글자에는 따옴표를 붙여요.',
        success: "기름은 있는데, 불을 붙일 심지가 없네요!",
      },
    ],
    errand: {
      kind: "sheep",
      todo: "서쪽 길에 사는 양을 만나 인사하기",
      go: "🐑 양을 만나러 가기",
      found: "양이 폭신한 솜털을 나눠 줬어요!",
      ask: [{ ko: "심지는 양털을 꼬아서 만들 수 있어. 서쪽 길에 사는 양에게 다가가 인사하면 솜털을 나눠 줄 거야." }],
    },
    closing: [
      { ko: "폭신폭신하네! 자, 양털로 꼰 심지랑 기름이야. 장부를 고쳐 줬으니 그냥 가져가." },
      { ko: "이제 렌즈만 있으면 돼. 놀이섬의 올리비아 코치가 반짝이는 걸 모으더라." },
    ],
  },
  {
    id: "lens",
    giver: "olivia",
    kind: "english",
    title: "더 밝은 렌즈",
    emoji: "🔍",
    opening: [{ en: "Welcome to Play Island! Are you ready to have fun?", ko: "놀이섬에 온 걸 환영해! 신나게 놀 준비 됐니?" }],
    lessons: [{ courseId: "english", id: "en-8" }],
    steps: [
      {
        kind: "choose",
        says: { en: "I'm Olivia, the coach. How can I help you?", ko: "나는 코치 올리비아야. 무엇을 도와줄까?" },
        goal: "등대에 쓸 렌즈가 필요하다고 말하세요.",
        options: [
          { text: "We need a lens for the lighthouse." },
          { text: "We are a lens for the lighthouse.", why: "'우리는 등대 렌즈예요'라는 말이에요. 올리비아가 깜짝 놀랐어요!" },
          { text: "We don't need a lens.", why: "don't need는 '필요 없다'예요. 렌즈를 못 받을 뻔했어요." },
        ],
      },
      {
        kind: "choose",
        says: { en: "I have two lenses. The blue one is bigger, but the clear one is brighter.", ko: "" },
        goal: "등대는 밝을수록 좋아요. 어느 렌즈를 달라고 할까요?",
        options: [
          { text: "The clear one, please." },
          { text: "The blue one, please.", why: "파란 렌즈는 bigger, 더 클 뿐이에요. '더 밝은'은 brighter예요." },
          { text: "The bigger one, please.", why: "bigger는 '더 큰'이에요. '더 밝은'은 brighter예요." },
        ],
      },
      {
        kind: "build",
        says: { en: "Good choice! Why do you like it?", ko: "잘 골랐어! 왜 그게 좋아?" },
        goal: "'파란 것보다 더 밝으니까요.'라고 말하세요.",
        answer: ["Because", "it is", "brighter", "than", "the blue one"],
        extra: ["bright", "brightest"],
        hint: "둘을 견줄 때는 비교급 + than이에요. bright → brighter.",
      },
    ],
    errand: {
      kind: "play",
      todo: "축구로 한 골 넣기, 또는 파크 골프 한 홀 마치기",
      go: "⚽ 축구장으로 가기",
      found: "올리비아 코치가 엄지를 번쩍 들었어요!",
      ask: [{ en: "You can have it. But first, play with me! Score one goal or finish one hole of golf.", ko: "가져가도 좋아. 하지만 먼저 나랑 놀자! 한 골을 넣거나 골프 한 홀을 마쳐 봐." }],
    },
    closing: [
      { en: "That was awesome! Here is your lens. Be careful with it.", ko: "정말 멋졌어! 자, 렌즈야. 조심히 다뤄 줘." },
      { en: "Now go and light up the sea!", ko: "이제 가서 바다를 환하게 밝혀 줘!" },
    ],
  },
  {
    id: LIGHT_CHAPTER,
    giver: "haesol",
    kind: "python",
    title: "다시 켜지는 등대",
    emoji: "💡",
    opening: [
      { ko: "톱니에 기름, 심지, 렌즈까지! 네가 다 모아 왔구나." },
      { ko: "마지막으로 불빛 코드를 완성하면 된단다. 노라 선장에게 모스 부호로 이름을 불러 주자꾸나." },
    ],
    lessons: [
      { courseId: "python", id: "py-4" },
      { courseId: "python", id: "py-5" },
    ],
    steps: [
      {
        kind: "code",
        title: "불빛으로 이름 부르기",
        story: "code는 글자마다 모스 부호를 적은 딕셔너리예요. word의 글자를 하나씩 꺼내, 그 글자의 부호를 한 줄에 하나씩 출력하세요.",
        starter: "for letter in ___:\n    print(code[___])",
        cases: [
          { vars: { code: MORSE, word: "NORA" }, expect: "-.\n---\n.-.\n.-" },
          { vars: { code: MORSE, word: "HI" }, expect: "....\n.." },
        ],
        hint: "for는 글자(문자열)에서도 한 글자씩 꺼내요. 꺼낸 글자는 letter에 들어 있어요.",
        success: "길게, 짧게! 불빛이 노라를 부르고 있어요.",
      },
      {
        kind: "code",
        title: "밤에만 켜지게 하기",
        story: "저녁 18시부터, 그리고 새벽 6시 전까지는 \"켜짐\", 나머지 시간에는 \"꺼짐\"을 돌려주는 함수를 완성하고, hour를 넣어 출력하세요.",
        starter: 'def lamp(hour):\n    if hour >= 18 ___ hour < 6:\n        return "켜짐"\n    return "꺼짐"\n\nprint(lamp(___))',
        cases: [
          { vars: { hour: 20 }, expect: "켜짐" },
          { vars: { hour: 3 }, expect: "켜짐" },
          { vars: { hour: 12 }, expect: "꺼짐" },
          { vars: { hour: 6 }, expect: "꺼짐" },
        ],
        hint: "둘 중 하나만 맞아도 되는 조건은 or로 이어요. 함수를 부를 때는 괄호 안에 값을 넣어요.",
        success: "찰칵, 우웅... 등대가 돌기 시작했어요!",
      },
    ],
    closing: [
      { ko: "불이 들어왔다! 보렴, 바다 끝까지 환하구나. 모두 네 덕분이야." },
      { ko: "저기 배 한 척이 부두로 들어오는구나. 노라 선장이다! 어서 바닷가로 마중 가자꾸나." },
    ],
  },
  {
    id: "captain",
    giver: "nora",
    kind: "english",
    title: "노라 선장이 돌아왔다",
    emoji: "⛵",
    opening: [{ en: "Land at last! Your light brought me home.", ko: "드디어 육지다! 너희 불빛이 나를 집으로 데려다줬어." }],
    lessons: [
      { courseId: "english", id: "en-1" },
      { courseId: "english", id: "en-6" },
    ],
    steps: [
      {
        kind: "choose",
        says: { en: "Hello! I'm Captain Nora. You wrote to me, right?", ko: "안녕! 나는 노라 선장이야. 네가 답장을 써 줬지?" },
        goal: "처음 만난 노라 선장에게 인사하세요.",
        options: [
          { text: "Yes! Nice to meet you, Captain Nora." },
          { text: "Yes! Long time no see, Captain Nora.", why: "Long time no see는 오랜만에 다시 만난 사람에게 하는 인사예요." },
          { text: "Yes! Good night, Captain Nora.", why: "Good night은 헤어지거나 잘 때 하는 인사예요. 방금 만났는데요!" },
        ],
      },
      {
        kind: "choose",
        says: { en: "The light was so bright! Who fixed the lighthouse?", ko: "불빛이 정말 밝았어! 누가 등대를 고쳤니?" },
        goal: "모두 함께 고쳤다고 말하세요.",
        options: [
          { text: "We fixed it together." },
          { text: "We will fix it together.", why: "will은 앞으로 할 일이에요. 이미 고쳤으니 fixed를 써요." },
          { text: "It fixed us together.", why: "'등대가 우리를 고쳤어요'가 됐어요. 순서가 바뀌면 뜻도 바뀌어요!" },
        ],
      },
      {
        kind: "build",
        says: { en: "You are wonderful! I'm going to sail again next week.", ko: "정말 멋지구나! 나는 다음 주에 다시 항해를 떠날 거야." },
        goal: "'언제 돌아올 거예요?'라고 물어보세요.",
        answer: ["When", "will", "you", "come back"],
        extra: ["did", "coming"],
        hint: "앞으로의 일을 물을 때는 When + will + 주어 + 동사원형 순서예요.",
      },
    ],
    errand: {
      kind: "bottle",
      todo: "배를 타고 유리병 편지 한 개 건지기",
      go: "⛵ 부두로 가기",
      found: "노라 선장의 고맙다는 편지를 찾았어요!",
      ask: [{ en: "Soon! Oh, I dropped my thank-you letters into the sea. Can you find one bottle?", ko: "금방 올게! 아 참, 고맙다는 편지를 바다에 떨어뜨렸어. 유리병 하나만 찾아 줄래?" }],
    },
    closing: [
      { en: "You found it! That letter is for you. Thank you, my friend.", ko: "찾았구나! 그 편지는 네 거야. 고마워, 내 친구." },
      { en: "Please take my hat. You are a captain now, too!", ko: "내 모자를 받아 줘. 이제 너도 선장이야!" },
    ],
  },
];
export const chapterOf = (id: string) => CHAPTERS.find((c) => c.id === id);

/** What is saved: chapters finished, chapters whose puzzles are solved, and chapters whose errand is run. */
export type StorySave = { done: string[]; solved: string[]; fetched: string[] };
/** talk: hear them out and solve the puzzles. errand: go and do it. return: come back and tell. */
export type StoryPhase = "talk" | "errand" | "return";
export function storyNow(s: StorySave): { chapter: Chapter; phase: StoryPhase } | null {
  const chapter = CHAPTERS.find((c) => !s.done.includes(c.id));
  if (!chapter) return null;
  const phase = !s.solved.includes(chapter.id) ? "talk" : chapter.errand && !s.fetched.includes(chapter.id) ? "errand" : "return";
  return { chapter, phase };
}
/** The captain is only ashore once the lighthouse is lit. */
export const isAshore = (id: VillagerId, s: Pick<StorySave, "done">) => id !== "nora" || s.done.includes(LIGHT_CHAPTER);
