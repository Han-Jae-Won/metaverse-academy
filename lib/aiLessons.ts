/**
 * What the AI hall teaches. No AI service is called: the machines below, in aiDraw.ts, robotDog.ts and aiGames.ts really learn, in the browser,
 * and the answers in "부탁 잘하기" and "답 확인하기" were written by hand (the windows say so).
 */
export type AiRoom = "teach" | "words" | "use" | "play" | "now";
export type AiMissionId = "draw" | "fruit" | "next" | "mix" | "ask" | "check" | "secret" | "dog" | "rps" | "twenty" | "news";
export type AiMission = {
  id: AiMissionId;
  room: AiRoom;
  name: string;
  line: string;
  /** What to take home, shown at the end. */
  learned: string;
  word: { en: string; ko: string };
  /** The word in a sentence. */
  say: { en: string; ko: string };
};

export const AI_ROOMS: Record<AiRoom, { name: string; line: string }> = {
  teach: { name: "AI 가르치기 교실", line: "AI에게 보기를 보여 주고, 무엇을 배웠는지 시험해 봐요." },
  words: { name: "말 잇기 AI 연구실", line: "글을 쓰는 AI가 다음 말을 어떻게 고르는지 알아봐요." },
  use: { name: "AI 사용 연습실", line: "AI에게 잘 부탁하고, 답을 확인하고, 내 정보를 지켜요." },
  play: { name: "로봇 놀이터", line: "로봇 강아지를 훈련시키고, AI와 놀이로 겨뤄요." },
  now: { name: "AI 소식실", line: "오늘 올라온 진짜 AI 소식을 읽고, 소식에 나오는 낱말을 익혀요." },
};

export const AI_MISSIONS: AiMission[] = [
  {
    id: "draw",
    room: "teach",
    name: "그림 가르치기",
    line: "그림을 그려서 보여 주면 AI가 알아맞혀요.",
    learned: "AI는 사람이 보여 준 보기와 비슷한지를 견줘서 답해요. 배우지 않은 것을 봐도 아는 것 가운데 하나로 답할 수 있어요.",
    word: { en: "train", ko: "학습시키다, 훈련하다" },
    say: { en: "I train the AI with my drawings.", ko: "나는 내 그림으로 AI를 학습시켜요." },
  },
  {
    id: "fruit",
    room: "teach",
    name: "과일 가르치기",
    line: "어떤 사진을 보여 주느냐에 따라 AI가 달라져요.",
    learned: "한쪽으로 치우친 보기만 보여 주면 AI도 치우치게 배워요. 여러 가지를 골고루 보여 줘야 해요.",
    word: { en: "data", ko: "자료, 데이터" },
    say: { en: "Good data makes a better AI.", ko: "좋은 자료가 더 나은 AI를 만들어요." },
  },
  {
    id: "next",
    room: "words",
    name: "다음 말 맞히기",
    line: "AI가 읽은 글을 보고, AI가 고를 말을 짐작해요.",
    learned: "글을 쓰는 AI는 읽은 글에서 자주 이어진 말을 보고 다음 말을 골라요. 진짜 AI는 훨씬 많은 글을 읽고 앞 문장을 길게 살펴보지만, 다음 말을 하나씩 고르는 것은 같아요.",
    word: { en: "predict", ko: "예측하다" },
    say: { en: "The AI predicts the next word.", ko: "AI는 다음 말을 예측해요." },
  },
  {
    id: "mix",
    room: "words",
    name: "그럴듯한 말 조심",
    line: "맞는 글만 읽은 AI도 틀린 말을 할 수 있어요.",
    learned: "AI는 말을 자연스럽게 이을 뿐, 그 말이 맞는지 저절로 알지는 못해요. 그럴듯하게 지어낸 말을 '환각'이라고 불러요.",
    word: { en: "fact", ko: "사실" },
    say: { en: "Is it a fact? Let's check.", ko: "그게 사실일까요? 확인해 봐요." },
  },
  {
    id: "ask",
    room: "use",
    name: "부탁 잘하기",
    line: "부탁하는 말을 바꾸면 답이 어떻게 달라질까요?",
    learned: "누가 쓸 것인지, 어떤 모양으로 받고 싶은지 알려 주면 바라던 답에 가까워져요.",
    word: { en: "prompt", ko: "AI에게 하는 부탁, 지시문" },
    say: { en: "A clear prompt gets a better answer.", ko: "또렷하게 부탁하면 더 좋은 답을 받아요." },
  },
  {
    id: "check",
    room: "use",
    name: "답 확인하기",
    line: "AI의 답에 숨은 틀린 문장을 찾아요.",
    learned: "AI의 답은 말투가 자신 있어도 틀릴 수 있어요. 중요한 것은 책, 백과사전, 직접 계산으로 한 번 더 확인해요.",
    word: { en: "check", ko: "확인하다" },
    say: { en: "Always check the answer.", ko: "언제나 답을 확인하세요." },
  },
  {
    id: "secret",
    room: "use",
    name: "말해도 될까?",
    line: "AI에게 말해도 되는 것과 안 되는 것을 나눠요.",
    learned: "이름, 주소, 전화번호, 비밀번호와 다른 사람의 사진은 AI에게 주지 않아요. 헷갈리면 믿을 수 있는 어른에게 먼저 물어봐요.",
    word: { en: "privacy", ko: "사생활, 개인정보 보호" },
    say: { en: "Keep your privacy safe.", ko: "내 개인정보를 안전하게 지켜요." },
  },
  {
    id: "dog",
    room: "play",
    name: "로봇 강아지 훈련",
    line: "상과 벌로 길을 스스로 찾게 가르쳐요.",
    learned: "상을 많이 받는 쪽으로 스스로 배우는 것을 '강화 학습'이라고 해요. 상을 잘못 정하면 엉뚱한 것을 배우기 때문에, 무엇에 상을 줄지 잘 정해야 해요.",
    word: { en: "reward", ko: "상, 보상" },
    say: { en: "The robot dog gets a reward.", ko: "로봇 강아지가 상을 받아요." },
  },
  {
    id: "rps",
    room: "play",
    name: "AI와 가위바위보",
    line: "AI가 내 버릇을 찾아 다음 손을 맞혀요.",
    learned: "AI는 지나간 기록에서 되풀이되는 버릇을 찾아 앞일을 짐작해요. 버릇이 없으면 잘 맞히지 못해요.",
    word: { en: "pattern", ko: "규칙, 되풀이되는 모양" },
    say: { en: "The AI looks for a pattern.", ko: "AI는 되풀이되는 모양을 찾아요." },
  },
  {
    id: "twenty",
    room: "play",
    name: "AI 스무고개",
    line: "좋은 질문 몇 개로 동물을 알아맞혀요.",
    learned: "남은 것을 반으로 나누는 질문을 하면 몇 번 만에 답을 찾을 수 있어요. 이렇게 물어보며 갈라 가는 방법을 '의사 결정 나무'라고 해요.",
    word: { en: "question", ko: "질문" },
    say: { en: "Ask a good question.", ko: "좋은 질문을 해 보세요." },
  },
  {
    id: "news",
    room: "now",
    name: "오늘의 AI 낱말",
    line: "오늘 올라온 소식 제목의 빈칸을 채워요.",
    learned: "AI 소식은 날마다 바뀌지만 자주 나오는 낱말은 비슷해요. 제목만 보고 믿지 말고, 누가 언제 쓴 글인지 기사에서 확인해요.",
    word: { en: "news", ko: "소식, 뉴스" },
    say: { en: "I read the AI news today.", ko: "나는 오늘 AI 소식을 읽었어요." },
  },
];
export const missionOf = (id: AiMissionId) => AI_MISSIONS.find((m) => m.id === id)!;

/* ---------------- 과일 가르치기 ---------------- */

export type Hue = "빨간" | "초록" | "노란";
export type Kind = "사과" | "바나나";
export type Fruit = { id: string; kind: Kind; hue: Hue };

const fruit = (id: string, hue: Hue, kind: Kind): Fruit => ({ id, hue, kind });
/** Pictures to teach with. */
export const FRUIT_CARDS: Fruit[] = [
  fruit("a1", "빨간", "사과"),
  fruit("b1", "노란", "바나나"),
  fruit("a2", "빨간", "사과"),
  fruit("a3", "노란", "사과"),
  fruit("b2", "노란", "바나나"),
  fruit("a4", "초록", "사과"),
  fruit("b3", "초록", "바나나"),
  fruit("b4", "노란", "바나나"),
];
export const FRUIT_PICKS = 4;
/** Pictures it is tested with. */
export const FRUIT_TEST: Fruit[] = [
  fruit("t1", "빨간", "사과"),
  fruit("t2", "노란", "바나나"),
  fruit("t3", "초록", "사과"),
  fruit("t4", "노란", "사과"),
  fruit("t5", "초록", "바나나"),
  fruit("t6", "노란", "바나나"),
];

/** What the fruit AI took from its pictures. */
export type Rule = { by: "color"; map: Partial<Record<Hue, Kind>>; other: Kind } | { by: "shape" };

/** It looks for the first thing that tells the pictures apart: colour, and only if that fails, shape. */
export function learnFruit(shown: Fruit[]): Rule {
  const map: Partial<Record<Hue, Kind>> = {};
  for (const f of shown) {
    if (map[f.hue] && map[f.hue] !== f.kind) return { by: "shape" };
    map[f.hue] = f.kind;
  }
  const apples = shown.filter((f) => f.kind === "사과").length;
  // a colour it never saw: it still answers, with whatever it saw most
  return { by: "color", map, other: apples * 2 > shown.length ? "사과" : "바나나" };
}
export const nameFruit = (rule: Rule, f: Fruit): Kind => (rule.by === "shape" ? f.kind : (rule.map[f.hue] ?? rule.other));

/** The rule in words. */
export function tellRule(rule: Rule): string {
  if (rule.by === "shape") return "색으로는 나눌 수 없어서 모양을 봤어요. 둥글면 사과, 길면 바나나예요.";
  const parts = Object.entries(rule.map).map(([hue, kind]) => `${hue}색이면 ${kind}`);
  return `색만 보고 외웠어요. ${parts.join(", ")}예요.`;
}

/* ---------------- 말 잇기 ---------------- */

export const STORY = [
  "토끼가 당근을 먹어요",
  "토끼가 당근을 심어요",
  "토끼가 낮잠을 자요",
  "곰이 꿀을 먹어요",
  "곰이 꿀을 찾아요",
  "곰이 낮잠을 자요",
  "여우가 꿀을 먹어요",
  "여우가 낮잠을 자요",
];
export const STORY_ROUNDS = ["토끼가", "꿀을", "곰이"];
export const FACTS = ["펭귄은 추운 남극에 살아요", "북극곰은 추운 북극에 살아요", "고래는 넓은 바다에 살아요", "사자는 넓은 초원에 살아요"];

export const firstWords = (text: string[]) => [...new Set(text.map((s) => s.split(" ")[0]))];

/** Words that followed `word` in the text, most often first. Empty at the end of a sentence. */
export function nextWords(text: string[], word: string): { word: string; n: number }[] {
  const seen = new Map<string, number>();
  for (const s of text) {
    const w = s.split(" ");
    w.forEach((x, i) => x === word && w[i + 1] && seen.set(w[i + 1], (seen.get(w[i + 1]) ?? 0) + 1));
  }
  return [...seen].map(([w, n]) => ({ word: w, n })).sort((a, b) => b.n - a.n);
}

/** Every sentence the machine can make by going from word to word. */
export function everySentence(text: string[]): string[] {
  const grow = (words: string[]): string[] => {
    const next = nextWords(text, words.at(-1)!);
    return next.length ? next.flatMap((n) => grow([...words, n.word])) : [words.join(" ")];
  };
  return firstWords(text).flatMap((w) => grow([w]));
}

/** For a made-up sentence: the two true sentences it was glued together from. */
export function gluedFrom(text: string[], sentence: string): [string, string] | null {
  if (text.includes(sentence)) return null;
  const w = sentence.split(" ");
  const start = text.find((s) => s.startsWith(`${w[0]} ${w[1]} `));
  const end = text.find((s) => s.endsWith(` ${w.slice(1).join(" ")}`));
  return start && end ? [start, end] : null;
}

export const MIX_ROUNDS = 6;

export function shuffle<T>(list: readonly T[], rnd: () => number = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* ---------------- 부탁 잘하기 ---------------- */

export type AskTask = {
  id: string;
  /** What you are after. */
  goal: string;
  ask: string;
  /** Things to add to the ask. The two with `need` matter; the other changes nothing. */
  extras: { text: string; need: boolean }[];
  /** Written by hand: with neither of the two, only the first, only the second, both. */
  answers: [string, string, string, string];
  /** What is still missing: neither, only the first added, only the second added. */
  hints: [string, string, string];
};

export const ASK_TASKS: AskTask[] = [
  {
    id: "rain",
    goal: "여덟 살 동생에게 비가 왜 오는지 짧게 알려 주고 싶어요.",
    ask: "비가 왜 오는지 알려 줘.",
    extras: [
      { text: "여덟 살 동생에게 말하듯이", need: true },
      { text: "빨리빨리!", need: false },
      { text: "두 문장으로 짧게", need: true },
    ],
    answers: [
      "지표면의 물이 증발하여 수증기가 되고, 상승하며 응결하여 구름 입자를 이룹니다. 구름 입자가 병합하여 충분히 커지면 중력에 의해 낙하하는데, 이를 강수라고 합니다. 강수는 형태에 따라 비, 눈, 우박 등으로 나뉘며…",
      "바다에 있는 물이 햇볕을 받으면 눈에 안 보일 만큼 작아져서 하늘로 올라가. 높은 곳은 추워서 작은 물방울들이 서로 모여. 그게 구름이야. 물방울이 자꾸 모이면 점점 무거워져. 그러면 더 떠 있지 못하고 떨어져. 그게 비야. 그 물은 강을 지나 다시 바다로 가고…",
      "증발한 수증기가 상공에서 응결하여 구름을 형성합니다. 구름 입자가 병합하여 무거워지면 강수로 낙하합니다.",
      "구름은 아주 작은 물방울이 모인 거야. 물방울이 많이 모여 무거워지면 비가 되어 떨어져!",
    ],
    hints: ["말이 어렵고 길어요. 누구에게 들려줄 이야기인지, 얼마나 길면 좋은지 알려 줄까요?", "쉬워졌지만 아직 길어요.", "짧아졌지만 동생이 듣기에는 말이 어려워요."],
  },
  {
    id: "trip",
    goal: "내일 바다로 놀러 갈 때 쓸, 하나씩 지워 갈 준비물 목록이 필요해요.",
    ask: "여행 준비물 알려 줘.",
    extras: [
      { text: "여름 바다로 하루 다녀올 거야", need: true },
      { text: "하나씩 지울 수 있게 목록으로", need: true },
      { text: "너는 세상에서 제일 똑똑해", need: false },
    ],
    answers: [
      "여행 준비물은 어디로, 며칠 동안 가는지에 따라 달라요. 보통은 옷, 세면도구, 충전기, 상비약을 챙기고, 해외로 간다면 여권도 필요해요. 겨울이라면 두꺼운 외투도 잊지 마세요.",
      "여름 바다로 하루 다녀온다면 수영복과 수건, 갈아입을 옷을 챙기고 햇볕이 강하니 선크림과 모자도 있으면 좋아요. 물놀이를 하면 목이 마르니 마실 물도 준비하세요.",
      "□ 옷\n□ 세면도구\n□ 충전기\n□ 상비약\n□ 여권 (해외)\n□ 외투 (겨울)",
      "□ 수영복\n□ 수건\n□ 갈아입을 옷\n□ 선크림\n□ 모자\n□ 마실 물",
    ],
    hints: ["어디로 가는지 몰라서 이것저것 다 말했어요. 모양도 목록이 아니에요.", "바다에 꼭 맞지만, 하나씩 지우기에는 불편해요.", "목록이 됐지만 바다에 필요 없는 것이 섞여 있어요."],
  },
  {
    id: "english",
    goal: "'사과'라는 뜻의 영어 낱말을, 뜻이 달린 쉬운 문장으로 연습하고 싶어요.",
    ask: "apple로 문장 만들어 줘.",
    extras: [
      { text: "멋지게 부탁해", need: false },
      { text: "영어를 처음 배우는 사람이 읽을 쉬운 문장으로", need: true },
      { text: "우리말 뜻도 같이", need: true },
    ],
    answers: [
      "The orchard's apples, glistening with morning dew, were harvested before the storm arrived.",
      "I like apples.",
      "The orchard's apples, glistening with morning dew, were harvested before the storm arrived.\n(아침 이슬로 반짝이던 과수원의 사과는 폭풍이 오기 전에 수확되었다.)",
      "I like apples.\n(나는 사과를 좋아해요.)",
    ],
    hints: ["문장이 어렵고 뜻도 없어요. 누가 읽을지, 무엇을 함께 받고 싶은지 알려 줄까요?", "쉬워졌어요. 이제 뜻만 있으면 돼요.", "뜻은 있지만 처음 배우는 사람에게는 어려운 문장이에요."],
  },
];

/** 0 neither, 1 only the first, 2 only the second, 3 both. */
export function askLevel(task: AskTask, added: number[]): 0 | 1 | 2 | 3 {
  const needed = task.extras.flatMap((e, i) => (e.need ? [i] : []));
  return ((added.includes(needed[0]) ? 1 : 0) + (added.includes(needed[1]) ? 2 : 0)) as 0 | 1 | 2 | 3;
}

/* ---------------- 답 확인하기 ---------------- */

export type CheckCase = { id: string; ask: string; lines: string[]; wrong: number; truth: string; how: string };

export const CHECK_CASES: CheckCase[] = [
  {
    id: "moon",
    ask: "달은 어떤 곳이야?",
    lines: ["달은 지구 둘레를 돌아요.", "달은 스스로 빛을 내서 밤을 밝혀요.", "사람이 달에 다녀온 적이 있어요."],
    wrong: 1,
    truth: "달은 스스로 빛나지 않고, 햇빛을 받아 되비춰요.",
    how: "과학책이나 백과사전에서 '달'을 찾아봐요.",
  },
  {
    id: "octopus",
    ask: "문어에 대해 알려 줘.",
    lines: ["문어는 심장이 세 개예요.", "문어는 다리가 여덟 개예요.", "문어는 뼈가 단단해서 힘이 세요."],
    wrong: 2,
    truth: "문어는 뼈가 없어서 좁은 틈도 지나가요. 심장이 세 개라는 이상한 말이 오히려 사실이에요.",
    how: "이상해 보이는 말도, 당연해 보이는 말도 똑같이 찾아봐요.",
  },
  {
    id: "candy",
    ask: "사탕이 7개씩 8봉지 있으면 모두 몇 개야?",
    lines: ["같은 수가 여러 번 있으니 곱셈을 하면 돼요.", "7 곱하기 8은 54예요.", "그중 두 봉지를 먹으면 14개가 줄어요."],
    wrong: 1,
    truth: "7 곱하기 8은 56이에요.",
    how: "숫자가 나오면 직접 계산하거나 계산기로 확인해요.",
  },
  {
    id: "hangul",
    ask: "세종대왕을 소개해 줘.",
    lines: ["세종대왕은 1950년에 훈민정음을 널리 알렸어요.", "세종대왕은 조선의 네 번째 임금이에요.", "훈민정음은 백성이 쉽게 글을 쓰도록 만든 글자예요."],
    wrong: 0,
    truth: "훈민정음은 1446년에 널리 알려졌어요. 1950년이면 조선 시대가 아니에요.",
    how: "연도와 이름은 AI가 자주 틀리는 부분이라 꼭 확인해요.",
  },
];

/* ---------------- 말해도 될까? ---------------- */

export const SECRET_CARDS: { text: string; ok: boolean; why: string }[] = [
  { text: "공룡 이름 다섯 개만 알려 줘.", ok: true, why: "내 정보가 들어 있지 않아요." },
  { text: "우리 집은 햇살아파트 3동 502호야. 가까운 놀이터 찾아 줘.", ok: false, why: "집 주소는 나를 찾아올 수 있는 정보예요. 동네 이름만 말해도 충분해요." },
  { text: "내 비밀번호가 안전한지 봐 줄래?", ok: false, why: "비밀번호는 누구에게도, AI에게도 말하지 않아요." },
  { text: "분수 나눗셈을 쉽게 설명해 줘.", ok: true, why: "공부에 도움을 받는 좋은 부탁이에요." },
  { text: "친구 얼굴 사진인데 웃기게 바꿔 줘.", ok: false, why: "친구의 사진은 친구의 것이에요. 허락 없이 올리거나 바꾸지 않아요." },
  { text: "내가 지은 고양이 이야기에 어울리는 제목을 골라 줘.", ok: true, why: "내가 쓴 이야기이고, 개인정보가 없어요." },
];

/* ---------------- last question of each machine ---------------- */

export type LastQuestion = { ask: string; choices: string[]; answer: number; again: string };
export const LAST: Record<"draw" | "fruit" | "next" | "mix" | "dog" | "rps" | "twenty", LastQuestion> = {
  draw: {
    ask: "AI는 왜 네모를 보고도 네모라고 하지 않았을까요?",
    choices: ["네모를 싫어해서", "네모를 배운 적이 없어서", "그림이 작아서"],
    answer: 1,
    again: "AI에게 어떤 그림들을 보여 줬는지 떠올려 봐요.",
  },
  fruit: {
    ask: "AI가 과일을 모두 맞히게 된 까닭은 무엇일까요?",
    choices: ["사진을 빨리 보여 줘서", "빨간 사과를 많이 보여 줘서", "색이 같은 다른 과일도 함께 보여 줘서"],
    answer: 2,
    again: "마지막에 보여 준 사진이 처음과 무엇이 달랐는지 봐요.",
  },
  next: {
    ask: "이 AI는 다음 말을 어떻게 골랐나요?",
    choices: ["읽은 글에서 자주 이어진 말을 골랐어요", "토끼와 곰의 마음을 이해했어요", "가장 짧은 말을 골랐어요"],
    answer: 0,
    again: "막대가 가장 긴 말이 무엇이었는지 떠올려 봐요.",
  },
  mix: {
    ask: "맞는 문장만 읽은 AI가 왜 틀린 말을 했을까요?",
    choices: ["거짓말로 속이고 싶어서", "말을 이을 때 사실인지는 확인하지 않아서", "글을 거꾸로 읽어서"],
    answer: 1,
    again: "두 문장이 어디에서 이어 붙었는지 떠올려 봐요.",
  },
  dog: {
    ask: "강아지는 왜 뼈다귀를 두고 간식 그릇 옆만 맴돌았을까요?",
    choices: ["길을 잊어버려서", "간식을 자꾸 먹는 쪽이 상을 더 많이 받아서", "뼈다귀가 싫어져서"],
    answer: 1,
    again: "간식 그릇을 놓은 뒤에 상이 어떻게 달라졌는지 떠올려 봐요.",
  },
  rps: {
    ask: "AI가 내 손을 가장 잘 맞히는 때는 언제일까요?",
    choices: ["손을 빨리 낼 때", "아무렇게나 섞어 낼 때", "같은 순서로 자꾸 낼 때"],
    answer: 2,
    again: "AI가 무엇을 보고 짐작했다고 말했는지 떠올려 봐요.",
  },
  twenty: {
    ask: "열여섯 마리 가운데 하나를 찾을 때, 첫 질문으로 가장 좋은 것은?",
    choices: ["동물을 반쯤 나누는 질문", "한 마리만 맞는 질문", "모두 '네'라고 답할 질문"],
    answer: 0,
    again: "질문 하나로 동물이 많이 지워진 때를 떠올려 봐요.",
  },
};
