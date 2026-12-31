import { COURSE_IDS } from "../content";
import { useContent } from "../content-client";
import { LANDMARKS } from "../landmarks";
import { useStore } from "../store";

export type Counter =
  | "game"
  | "game50"
  | "lesson"
  | "landmark"
  | "stamp"
  | "chat"
  | "emote"
  | "coins"
  | "shop"
  | "hall"
  | "fish"
  | "golf"
  | "retro"
  | "book"
  | "pizza"
  | "lab"
  | "ai"
  | "math"
  | "code"
  | "water"
  | "surf"
  | "snorkel"
  | "dive"
  | "whale"
  | "swim"
  | "cleanup"
  | "band"
  | "jam"
  | "bottle"
  | "story"
  | "econ"
  | "cook"
  | "library"
  | "history"
  | "trivia"
  | "extra";

export type MissionDef = { id: string; counter: Counter; target: number; text: string; emoji: string; available?: () => boolean };

const lessonsLeft = () => {
  const { content } = useContent.getState();
  const done = useStore.getState().completedLessons;
  return COURSE_IDS.some((c) => content.courses[c].lessons.some((l) => !done[l.id]));
};

export const MISSIONS: MissionDef[] = [
  { id: "game2", counter: "game", target: 2, text: "미니게임 2판 하기", emoji: "🎮" },
  { id: "game3", counter: "game", target: 3, text: "미니게임 3판 하기", emoji: "🕹️" },
  { id: "score50", counter: "game50", target: 1, text: "미니게임에서 50점 이상 받기", emoji: "💯" },
  { id: "lesson1", counter: "lesson", target: 1, text: "강의 1개 끝내기", emoji: "📖", available: lessonsLeft },
  { id: "landmark2", counter: "landmark", target: 2, text: "세계 명소 2곳 구경하기", emoji: "🗺️" },
  {
    id: "stamp1",
    counter: "stamp",
    target: 1,
    text: "명소 퀴즈를 풀고 새 여권 도장 1개 받기",
    emoji: "🛂",
    available: () => useStore.getState().stamps.length < LANDMARKS.length,
  },
  { id: "chat1", counter: "chat", target: 1, text: "채팅으로 인사 한 번 하기", emoji: "💬" },
  { id: "emote3", counter: "emote", target: 3, text: "이모트 3번 쓰기 (키 1~4)", emoji: "👋" },
  { id: "coins60", counter: "coins", target: 60, text: "코인 60개 모으기", emoji: "🪙" },
  { id: "fish3", counter: "fish", target: 3, text: "낚시터에서 3번 낚기", emoji: "🎣" },
  { id: "retro2", counter: "retro", target: 2, text: "놀이마당에서 옛날 놀이 2판 하기", emoji: "🪀" },
  { id: "book1", counter: "book", target: 1, text: "그림책 나무에서 영어 그림책 1권 읽기", emoji: "📖" },
  { id: "pizza1", counter: "pizza", target: 1, text: "피자 가게 한 번 열기", emoji: "🍕" },
  { id: "cook1", counter: "cook", target: 1, text: "요리관에서 요리 한 가지 만들기", emoji: "🍳" },
  { id: "library1", counter: "library", target: 1, text: "도서관에서 이야기 한 편 읽기", emoji: "📚" },
  { id: "econ1", counter: "econ", target: 1, text: "경제관에서 활동 1개 마치기", emoji: "🪙" },
  { id: "trivia1", counter: "trivia", target: 1, text: "상식관에서 한 판 풀기", emoji: "💡" },
  { id: "extra1", counter: "extra", target: 1, text: "체험 마당에서 활동 한 가지 하기", emoji: "🪁" },
  { id: "lab1", counter: "lab", target: 1, text: "과학 실험실에서 궁금증 1개 풀기", emoji: "🧪" },
  { id: "history1", counter: "history", target: 1, text: "역사관에서 시간 여행·유물 복원·연표 놀이 가운데 1번 하기", emoji: "🏺" },
  { id: "ai1", counter: "ai", target: 1, text: "AI관에서 활동 1개 마치기", emoji: "🤖" },
  { id: "math1", counter: "math", target: 1, text: "수학관에서 놀이 한 판 하기", emoji: "🧮" },
  { id: "code1", counter: "code", target: 1, text: "코딩관에서 거북이 그림이나 알고리즘 문제 1개 풀기", emoji: "🐢" },
  { id: "water1", counter: "water", target: 1, text: "과학 실험실 화분에 물 주기", emoji: "🪴" },
  { id: "golf2", counter: "golf", target: 2, text: "놀이섬에서 파크 골프 2홀 치기", emoji: "⛳" },
  { id: "surf2", counter: "surf", target: 2, text: "바닷가에서 서핑 2번 타기", emoji: "🏄" },
  { id: "snorkel2", counter: "snorkel", target: 2, text: "스노클링으로 산호초 생물 2마리 관찰하기", emoji: "🤿" },
  { id: "dive2", counter: "dive", target: 2, text: "잠수함을 타고 바다 생물 사진 2장 찍기", emoji: "🌊" },
  { id: "whale1", counter: "whale", target: 1, text: "배를 타고 고래·돌고래 관찰하기", emoji: "🐋" },
  { id: "swim1", counter: "swim", target: 1, text: "바다 수영 부표 레이스 1번 완주하기", emoji: "🏊" },
  { id: "cleanup2", counter: "cleanup", target: 2, text: "해변 조개를 줍거나 바다 표류물 2개 건지기", emoji: "🐚" },
  { id: "band1", counter: "band", target: 1, text: "광장 무대에서 악기 연주하기", emoji: "🎵" },
  { id: "bottle2", counter: "bottle", target: 2, text: "배를 타고 유리병 편지 2개 찾기", emoji: "🍾" },
  { id: "shop", counter: "shop", target: 1, text: "상점 구경하기", emoji: "🛍️" },
  { id: "hall2", counter: "hall", target: 2, text: "회화관과 코딩관 모두 가 보기", emoji: "🚪" },
];

export const MISSION_REWARD = 20;
export const MISSION_BONUS = 50;
const DAILY_COUNT = 3;

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Same three missions for everyone on the same day (nice to talk about in chat). */
export function pickMissions(day: string): string[] {
  const pool = MISSIONS.filter((m) => !m.available || m.available());
  const sorted = [...pool].sort((a, b) => hash(day + a.id) - hash(day + b.id));
  const out: MissionDef[] = [];
  for (const m of sorted) {
    if (out.some((o) => o.counter === m.counter)) continue; // variety
    out.push(m);
    if (out.length === DAILY_COUNT) break;
  }
  return out.map((m) => m.id);
}
