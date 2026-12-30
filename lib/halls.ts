import type { CourseId } from "./courses/types";
import type { HatId } from "./shop";

export type HallId = "conversation" | "coding" | "zoo" | "meditation" | "info" | "trend" | "news" | "cooking" | "tour" | "ai" | "library" | "math" | "history" | "economy" | "trivia";
export const HALL_IDS: HallId[] = ["conversation", "coding", "zoo", "meditation", "info", "trend", "news", "cooking", "tour", "ai", "library", "math", "history", "economy", "trivia"];

export type GameId = "words" | "sentence" | "spelling" | "listening" | "match" | "bugs" | "output" | "parsons" | "typing" | "robot";

/** Where a building stands on the campus. Every hall uses the same five lots around the plaza. */
export type Lot = "west" | "east" | "north" | "southeast" | "southwest";

export type BuildingSpec = {
  /** Panel opened at the door, e.g. "course", "games", "breath", "feed:news-top". */
  panel: string;
  label: string;
  emoji: string;
  color: string;
  roof: string;
  lot: Lot;
};

export type Hall = {
  id: HallId;
  name: string;
  emoji: string;
  tagline: string;
  /** One short line for lists of halls: at most 16 letters, so it never wraps on a phone. */
  brief: string;
  kind: "course" | "zoo" | "meditation" | "feed" | "cooking" | "tour" | "ai" | "library" | "math" | "history" | "economy" | "trivia";
  /** Card colours on the entrance page (Tailwind gradient stops). */
  card: string;
  /** One solid colour for the hall: UI highlights and the inlay in the plaza floor. */
  accent: string;
  courseId?: CourseId;
  /** More courses taught in the same hall, after the main one. */
  moreCourses?: CourseId[];
  buildings: BuildingSpec[];
  theme: { ground: string; sky: string; plaza: string; leaves: [number, number]; sun: [number, number, number] };
  games: GameId[];
  npcs: { name: string; color: string; hat: HatId; line: string }[];
};

const SHOP: BuildingSpec = { panel: "shop", label: "상점", emoji: "🛍️", color: "#fbcfe8", roof: "#db2777", lot: "southeast" };
const PORTAL: BuildingSpec = { panel: "portal", label: "다른 관 가는 문", emoji: "🚪", color: "#e0e7ff", roof: "#4338ca", lot: "southwest" };
const DAY_SUN: [number, number, number] = [40, 30, 20];

export const HALLS: Record<HallId, Hall> = {
  conversation: {
    id: "conversation",
    name: "회화관",
    emoji: "🗣️",
    tagline: "인사와 여행 영어부터 문법, 토익까지",
    brief: "기초 영어부터 토익까지",
    kind: "course",
    accent: "#2f66c9",
    card: "from-sky-400 to-blue-600",
    courseId: "english",
    moreCourses: ["english-talk", "english-grammar", "english-toeic"],
    buildings: [
      { panel: "course", label: "영어 강의동", emoji: "🇬🇧", color: "#93c5fd", roof: "#1d4ed8", lot: "west" },
      { panel: "games", label: "게임존", emoji: "🎮", color: "#c4b5fd", roof: "#6d28d9", lot: "east" },
      { panel: "hall", label: "수료증 홀", emoji: "🎓", color: "#bbf7d0", roof: "#15803d", lot: "north" },
      SHOP,
      PORTAL,
    ],
    theme: { ground: "#86efac", sky: "#bae6fd", plaza: "#e7e5e4", leaves: [0.3, 0.55], sun: DAY_SUN },
    games: ["words", "sentence", "spelling", "listening", "match"],
    npcs: [
      { name: "지우", color: "#f87171", hat: "cap", line: "영어 3강 퀴즈 어려워 😵" },
      { name: "Leo", color: "#34d399", hat: "beanie", line: "Hello! Nice to meet you!" },
      { name: "하린", color: "#fbbf24", hat: "grad", line: "문장 퍼즐 만점 받았어 ✨" },
      { name: "Emma", color: "#a78bfa", hat: "none", line: "How are you today?" },
    ],
  },
  coding: {
    id: "coding",
    name: "코딩관",
    emoji: "💻",
    tagline: "파이썬, 알고리즘, SQL을 바로 실행하며 배우고 코드로 그림도 그려요",
    brief: "파이썬·알고리즘·SQL 배우기",
    kind: "course",
    accent: "#a85608",
    card: "from-amber-400 to-orange-600",
    courseId: "python",
    moreCourses: ["python-play", "algorithm", "sql"],
    buildings: [
      { panel: "course", label: "코딩 강의동", emoji: "💻", color: "#fde68a", roof: "#ca8a04", lot: "west" },
      { panel: "games", label: "게임존", emoji: "🎮", color: "#c4b5fd", roof: "#6d28d9", lot: "east" },
      { panel: "hall", label: "수료증 홀", emoji: "🎓", color: "#bbf7d0", roof: "#15803d", lot: "north" },
      SHOP,
      PORTAL,
    ],
    theme: { ground: "#a5d8c3", sky: "#c7d2fe", plaza: "#e2e8f0", leaves: [0.42, 0.45], sun: DAY_SUN },
    games: ["bugs", "output", "parsons", "typing", "robot"],
    npcs: [
      { name: "도윤", color: "#60a5fa", hat: "cap", line: "print(\"Hello\") 😎" },
      { name: "서연", color: "#f472b6", hat: "beanie", line: "로봇 길찾기 5단계 깼다!" },
      { name: "민준", color: "#fbbf24", hat: "grad", line: "거북이로 무지개 소용돌이 그렸어 🐢" },
      { name: "Ada", color: "#34d399", hat: "none", line: "버그는 친구야 🐞" },
    ],
  },
  zoo: {
    id: "zoo",
    name: "동물원",
    emoji: "🦁",
    tagline: "영어 주문을 듣고 먹이를 주며 동물 20종과 친해져요",
    brief: "영어로 동물 20종 돌보기",
    kind: "zoo",
    accent: "#3d7f38",
    card: "from-lime-400 to-green-600",
    buildings: [
      { panel: "zoobook", label: "동물 도감 센터", emoji: "📖", color: "#fef3c7", roof: "#b45309", lot: "west" },
      { panel: "games", label: "게임존", emoji: "🎮", color: "#c4b5fd", roof: "#6d28d9", lot: "east" },
      SHOP,
      PORTAL,
    ],
    theme: { ground: "#9ccc65", sky: "#b3e5fc", plaza: "#e8dcc4", leaves: [0.25, 0.6], sun: DAY_SUN },
    games: ["listening", "match", "words", "spelling", "robot"],
    npcs: [
      { name: "사육사 민", color: "#16a34a", hat: "cap", line: "판다는 하루에 대나무를 12시간 먹어요 🐼" },
      { name: "Mia", color: "#f97316", hat: "none", line: "Look! A giraffe! 🦒" },
      { name: "준서", color: "#60a5fa", hat: "beanie", line: "도감 7마리 모았다!" },
    ],
  },
  meditation: {
    id: "meditation",
    name: "명상관",
    emoji: "🧘",
    tagline: "숨 고르기, 자연의 소리, 연꽃 피는 연못에서 마음 쉬기",
    brief: "숨 고르고 마음 쉬기",
    kind: "meditation",
    accent: "#6a58c4",
    card: "from-violet-400 to-indigo-600",
    buildings: [
      { panel: "breath", label: "호흡 명상실", emoji: "🌬️", color: "#ede9fe", roof: "#7c3aed", lot: "west" },
      { panel: "sound", label: "소리 명상실", emoji: "🎐", color: "#e0f2fe", roof: "#0369a1", lot: "east" },
      { panel: "journal", label: "감사 일기 정자", emoji: "📝", color: "#fef9c3", roof: "#78350f", lot: "north" },
      SHOP,
      PORTAL,
    ],
    theme: { ground: "#a7c4a0", sky: "#e9d5ff", plaza: "#f5f5f4", leaves: [0.93, 0.55], sun: [-30, 12, -40] },
    games: [],
    npcs: [
      { name: "하늘", color: "#c4b5fd", hat: "none", line: "숨을 천천히 들이마셔 보세요 🌿" },
      { name: "Noah", color: "#93c5fd", hat: "beanie", line: "Breathe in... breathe out..." },
    ],
  },
  info: {
    id: "info",
    name: "정보관",
    emoji: "ℹ️",
    tagline: "5일 예보, 환율 계산기, 역사 속 오늘을 한눈에",
    brief: "날씨·환율·역사 속 오늘",
    kind: "feed",
    accent: "#0c7f80",
    card: "from-cyan-400 to-teal-600",
    buildings: [
      { panel: "feed:weather", label: "세계 날씨", emoji: "🌤️", color: "#cffafe", roof: "#0e7490", lot: "west" },
      { panel: "feed:money", label: "환율 정보", emoji: "💱", color: "#dcfce7", roof: "#15803d", lot: "east" },
      { panel: "feed:onthisday", label: "역사 속 오늘", emoji: "📜", color: "#fef3c7", roof: "#92400e", lot: "north" },
      SHOP,
      PORTAL,
    ],
    theme: { ground: "#99d5c9", sky: "#cffafe", plaza: "#e2e8f0", leaves: [0.36, 0.5], sun: DAY_SUN },
    games: [],
    npcs: [
      { name: "안내원 수아", color: "#06b6d4", hat: "cap", line: "전광판에서 지금 세계 날씨를 보세요 🌍" },
      { name: "Tom", color: "#f59e0b", hat: "none", line: "What's the weather like today?" },
    ],
  },
  trend: {
    id: "trend",
    name: "트렌드관",
    emoji: "📈",
    tagline: "지금 사람들이 가장 많이 찾는 것들",
    brief: "요즘 많이 찾는 검색어",
    kind: "feed",
    accent: "#c23c65",
    card: "from-pink-400 to-rose-600",
    buildings: [
      { panel: "feed:trend-kr", label: "한국 인기 검색어", emoji: "🇰🇷", color: "#ffe4e6", roof: "#be123c", lot: "west" },
      { panel: "feed:trend-us", label: "세계 인기 검색어", emoji: "🌎", color: "#e0e7ff", roof: "#3730a3", lot: "east" },
      { panel: "feed:trend-tech", label: "테크 트렌드", emoji: "💡", color: "#fef9c3", roof: "#a16207", lot: "north" },
      SHOP,
      PORTAL,
    ],
    theme: { ground: "#b5e0a0", sky: "#fce7f3", plaza: "#f1f5f9", leaves: [0.3, 0.5], sun: DAY_SUN },
    games: [],
    npcs: [
      { name: "유나", color: "#ec4899", hat: "beanie", line: "요즘 이게 유행이래! 🔥" },
      { name: "Ryan", color: "#6366f1", hat: "cap", line: "It's trending right now!" },
    ],
  },
  news: {
    id: "news",
    name: "뉴스관",
    emoji: "📰",
    tagline: "분야별 뉴스와 영어 뉴스, 수상한 글을 찾는 뉴스 탐정",
    brief: "오늘의 뉴스와 뉴스 탐정",
    kind: "feed",
    accent: "#3f4d60",
    card: "from-slate-500 to-slate-800",
    buildings: [
      { panel: "feed:news-top", label: "주요 뉴스", emoji: "📰", color: "#f1f5f9", roof: "#334155", lot: "west" },
      { panel: "feed:news-world", label: "세계 뉴스", emoji: "🌍", color: "#dbeafe", roof: "#1e40af", lot: "east" },
      { panel: "feed:news-en", label: "영어 뉴스", emoji: "🇬🇧", color: "#fee2e2", roof: "#b91c1c", lot: "north" },
      SHOP,
      PORTAL,
    ],
    theme: { ground: "#9fd3a8", sky: "#dbeafe", plaza: "#e5e7eb", leaves: [0.32, 0.45], sun: DAY_SUN },
    games: [],
    npcs: [
      { name: "기자 현우", color: "#475569", hat: "cap", line: "출처를 꼭 확인하세요 🕵️" },
      { name: "Grace", color: "#ef4444", hat: "none", line: "Did you read today's headlines?" },
    ],
  },
  cooking: {
    id: "cooking",
    name: "요리관",
    emoji: "🍳",
    tagline: "영어 레시피로 만들어 보는 세계 요리 12가지",
    brief: "영어로 만드는 세계 요리",
    kind: "cooking",
    accent: "#b8402c",
    card: "from-red-400 to-orange-600",
    buildings: [
      { panel: "cook", label: "요리 교실", emoji: "🍳", color: "#fee2e2", roof: "#c2410c", lot: "west" },
      { panel: "kitchen", label: "부엌 상식 교실", emoji: "🧊", color: "#ecfccb", roof: "#4d7c0f", lot: "east" },
      { panel: "cookbook", label: "나의 요리책", emoji: "📒", color: "#fef3c7", roof: "#b45309", lot: "north" },
      SHOP,
      PORTAL,
    ],
    theme: { ground: "#b4d88b", sky: "#fde8d0", plaza: "#f0e2cf", leaves: [0.27, 0.55], sun: DAY_SUN },
    games: [],
    npcs: [
      { name: "요리사 도현", color: "#f8fafc", hat: "chef", line: "면은 봉지에 적힌 시간만큼 삶아요 🍝" },
      { name: "Olivia", color: "#fb923c", hat: "none", line: "It smells so good in here!" },
      { name: "나은", color: "#84cc16", hat: "beanie", line: "김밥 별 3개 받았어! 🍱" },
    ],
  },
  tour: {
    id: "tour",
    name: "관광 정보관",
    emoji: "🧭",
    tagline: "나라 정보를 보고, 가방을 싸고, 세계 명소로 떠나요",
    brief: "나라 정보와 여행 계획",
    kind: "tour",
    accent: "#a8481f",
    card: "from-orange-400 to-red-600",
    buildings: [
      { panel: "countries", label: "나라 안내소", emoji: "🌍", color: "#ffedd5", roof: "#c2410c", lot: "west" },
      { panel: "packing", label: "여행 가방 싸기", emoji: "🧳", color: "#dbeafe", roof: "#1e40af", lot: "east" },
      { panel: "mytrip", label: "여행 계획소", emoji: "🗺️", color: "#fef3c7", roof: "#92400e", lot: "north" },
      SHOP,
      PORTAL,
    ],
    theme: { ground: "#b5d99c", sky: "#bfe3f7", plaza: "#ede4d3", leaves: [0.28, 0.5], sun: DAY_SUN },
    games: [],
    npcs: [
      { name: "안내원 세나", color: "#f97316", hat: "cap", line: "떠나기 전에 그 나라 날씨부터 봐요 🌦️" },
      { name: "Oliver", color: "#3b82f6", hat: "none", line: "Where do you want to go?" },
      { name: "은우", color: "#22c55e", hat: "beanie", line: "내 여행 계획은 파리, 로마, 카이로야!" },
    ],
  },
  ai: {
    id: "ai",
    name: "AI관",
    emoji: "🤖",
    tagline: "AI를 직접 가르치고, 오늘의 AI 소식을 읽고, 똑똑하게 쓰는 법을 배워요",
    brief: "AI 가르치고 잘 쓰는 법",
    kind: "ai",
    accent: "#2b6f8f",
    card: "from-sky-500 to-slate-700",
    buildings: [
      { panel: "ai:teach", label: "AI 가르치기 교실", emoji: "🧠", color: "#d5e8f0", roof: "#2b6f8f", lot: "west" },
      { panel: "ai:words", label: "말 잇기 AI 연구실", emoji: "💬", color: "#fde9c8", roof: "#b45309", lot: "east" },
      { panel: "ai:use", label: "AI 사용 연습실", emoji: "🔍", color: "#dcefe0", roof: "#2f7a55", lot: "north" },
      SHOP,
      PORTAL,
    ],
    theme: { ground: "#a3d3bd", sky: "#cfe6f5", plaza: "#e5e9ec", leaves: [0.34, 0.48], sun: DAY_SUN },
    games: [],
    npcs: [
      { name: "연구원 다온", color: "#2b6f8f", hat: "grad", line: "AI도 배운 만큼만 알아요" },
      { name: "Kai", color: "#f59e0b", hat: "cap", line: "I trained an AI today!" },
      { name: "소율", color: "#34a37a", hat: "beanie", line: "AI가 틀린 말을 해서 찾아냈어!" },
    ],
  },
  library: {
    id: "library",
    name: "도서관",
    emoji: "📚",
    tagline: "우리말과 영어로 이야기를 읽고, 사서가 되어 보고, 독서 기록을 남겨요",
    brief: "우리말·영어 이야기 읽기",
    kind: "library",
    accent: "#7a4a2b",
    card: "from-amber-600 to-stone-700",
    buildings: [
      { panel: "stories", label: "이야기 열람실", emoji: "📖", color: "#f3e3c8", roof: "#7a4a2b", lot: "west" },
      { panel: "librarian", label: "사서 교실", emoji: "🔖", color: "#dfe8dc", roof: "#3c6b45", lot: "east" },
      { panel: "mybooks", label: "나의 서재", emoji: "🦉", color: "#e6e0ef", roof: "#4f4483", lot: "north" },
      SHOP,
      PORTAL,
    ],
    theme: { ground: "#a9cc8c", sky: "#dfe9ef", plaza: "#ebe3d6", leaves: [0.24, 0.5], sun: DAY_SUN },
    games: [],
    npcs: [
      { name: "사서 가온", color: "#7a4a2b", hat: "none", line: "무엇을 찾는지 말해 주면 같이 찾아 줄게요" },
      { name: "Lucy", color: "#3c6b45", hat: "beanie", line: "I read one story every day!" },
      { name: "태오", color: "#4f4483", hat: "cap", line: "491.42가 491.5보다 앞이래!" },
    ],
  },
  math: {
    id: "math",
    name: "수학관",
    emoji: "🧮",
    tagline: "장보기부터 미적분까지, 초등·중등·고등 생활 수학과 수학 놀이 15가지",
    brief: "생활 수학과 수학 놀이",
    kind: "math",
    accent: "#9b3d86",
    card: "from-fuchsia-500 to-purple-700",
    buildings: [
      { panel: "math:number", label: "수 놀이 교실", emoji: "🧮", color: "#fae8ff", roof: "#9b3d86", lot: "west" },
      { panel: "math:shape", label: "도형 놀이 교실", emoji: "📐", color: "#e0f2fe", roof: "#1f6f8b", lot: "east" },
      { panel: "math:think", label: "규칙과 확률 연구실", emoji: "🎲", color: "#fef3c7", roof: "#a8671c", lot: "north" },
      SHOP,
      PORTAL,
    ],
    theme: { ground: "#a9d49a", sky: "#e6dcf5", plaza: "#ece6ee", leaves: [0.3, 0.5], sun: DAY_SUN },
    games: [],
    npcs: [
      { name: "연구원 가온", color: "#9b3d86", hat: "grad", line: "양쪽에서 똑같이 빼면 저울은 그대로예요 ⚖️" },
      { name: "Lucas", color: "#f59e0b", hat: "cap", line: "Seven comes up the most! 🎲" },
      { name: "예린", color: "#38a3c0", hat: "beanie", line: "1+1이 40% 할인보다 싸더라! 🛒" },
    ],
  },
  history: {
    id: "history",
    name: "역사관",
    emoji: "🏺",
    tagline: "옛날로 시간 여행을 떠나고, 조각난 유물을 되살려요",
    brief: "시간 여행과 유물 복원",
    kind: "history",
    accent: "#8a5a1c",
    card: "from-amber-500 to-stone-700",
    buildings: [
      { panel: "timetrip", label: "시간 여행", emoji: "⏳", color: "#fdecc8", roof: "#92600f", lot: "west" },
      { panel: "relic", label: "유물 복원실", emoji: "🏺", color: "#f3ddd0", roof: "#9a4a2b", lot: "east" },
      { panel: "timeline", label: "연표 놀이", emoji: "📜", color: "#dcebe4", roof: "#2f6f62", lot: "north" },
      SHOP,
      PORTAL,
    ],
    theme: { ground: "#b9cf8f", sky: "#f3e3c3", plaza: "#eadfc9", leaves: [0.24, 0.5], sun: DAY_SUN },
    games: [],
    npcs: [
      { name: "학예사 이든", color: "#8a5a1c", hat: "grad", line: "토기 조각 하나에도 이야기가 있어요 🏺" },
      { name: "Clara", color: "#0ea5e9", hat: "none", line: "I want to see the pyramids!" },
      { name: "시우", color: "#f97316", hat: "cap", line: "세종대왕 때 김치는 안 빨갰대!" },
    ],
  },
  economy: {
    id: "economy",
    name: "경제관",
    emoji: "🪙",
    tagline: "가게와 무역항에서 사고팔고, 한 달 살림과 10년 모으기를 연습해요",
    brief: "장사하고 돈 모으는 연습",
    kind: "economy",
    accent: "#80620f",
    card: "from-yellow-500 to-emerald-700",
    buildings: [
      { panel: "stall", label: "레모네이드 가게", emoji: "🍋", color: "#fdf0b8", roof: "#b7860b", lot: "west" },
      { panel: "decade", label: "살림·모으기 연습실", emoji: "🌱", color: "#d9efdf", roof: "#2f7a55", lot: "east" },
      { panel: "econnote", label: "나의 경제 수첩", emoji: "🐷", color: "#fbe0e0", roof: "#a8485a", lot: "north" },
      SHOP,
      PORTAL,
    ],
    theme: { ground: "#b3d68a", sky: "#d8ecf5", plaza: "#efe6cf", leaves: [0.23, 0.55], sun: DAY_SUN },
    games: [],
    npcs: [
      { name: "가게 주인 보람", color: "#eab308", hat: "cap", line: "비 오는 날에는 조금만 만들어요" },
      { name: "Henry", color: "#2f7a55", hat: "none", line: "I save a little every week." },
      { name: "채원", color: "#a8485a", hat: "beanie", line: "이자에도 이자가 붙는대!" },
    ],
  },
  trivia: {
    id: "trivia",
    name: "상식관",
    emoji: "💡",
    tagline: "세상, 몸, 자연, 우리말까지 알아 두면 좋은 상식 카드 96장을 모아요",
    brief: "상식 카드 96장 모으기",
    kind: "trivia",
    accent: "#8a5a00",
    card: "from-yellow-500 to-amber-700",
    buildings: [
      { panel: "trivia", label: "상식 퀴즈방", emoji: "❓", color: "#fdf0c4", roof: "#a16207", lot: "west" },
      { panel: "guess", label: "어림 연구실", emoji: "⚖️", color: "#d9ecea", roof: "#1f6f6b", lot: "east" },
      { panel: "trivianote", label: "상식 수첩", emoji: "💡", color: "#e8e3f3", roof: "#5b4a91", lot: "north" },
      SHOP,
      PORTAL,
    ],
    theme: { ground: "#b3d68a", sky: "#fdf1cf", plaza: "#ece5d6", leaves: [0.22, 0.55], sun: DAY_SUN },
    games: [],
    npcs: [
      { name: "박사 이든", color: "#a16207", hat: "grad", line: "박쥐도 눈으로 볼 수 있어요. 소문은 확인해 봐야죠" },
      { name: "Zoe", color: "#1f6f6b", hat: "cap", line: "Did you know? A banana is a berry!" },
      { name: "채원", color: "#5b4a91", hat: "beanie", line: "사흘은 4일이 아니라 3일이래!" },
    ],
  },
};

/** Every course taught in a hall: the main one first. Empty for halls without courses. */
export function hallCourseIds(hall: Hall): CourseId[] {
  return hall.courseId ? [hall.courseId, ...(hall.moreCourses ?? [])] : [];
}

export const HALL_LIST: Hall[] = HALL_IDS.map((id) => HALLS[id]);

/** The hall where a course is taught. */
export const hallOfCourse = (id: CourseId): Hall => HALL_LIST.find((h) => hallCourseIds(h).includes(id))!;

export function isHallId(x: unknown): x is HallId {
  return typeof x === "string" && (HALL_IDS as string[]).includes(x);
}
