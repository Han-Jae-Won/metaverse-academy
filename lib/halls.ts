import type { CourseId } from "./courses/types";
import type { HatId } from "./shop";

export type HallId = "conversation" | "coding";

export type GameId = "words" | "sentence" | "spelling" | "listening" | "match" | "bugs" | "output" | "parsons" | "typing" | "robot";

export type Hall = {
  id: HallId;
  name: string;
  emoji: string;
  tagline: string;
  courseId: CourseId;
  /** More courses taught in the same hall, after the main one. */
  moreCourses?: CourseId[];
  courseBuilding: { label: string; emoji: string; color: string; roof: string };
  theme: { ground: string; sky: string; plaza: string; leaves: [number, number] };
  games: GameId[];
  npcs: { name: string; color: string; hat: HatId; line: string }[];
};

export const HALLS: Record<HallId, Hall> = {
  conversation: {
    id: "conversation",
    name: "회화관",
    emoji: "🗣️",
    tagline: "인사부터 여행 영어까지, 말하고 듣는 영어",
    courseId: "english",
    moreCourses: ["english-talk"],
    courseBuilding: { label: "영어 강의동", emoji: "🇬🇧", color: "#93c5fd", roof: "#1d4ed8" },
    theme: { ground: "#86efac", sky: "#bae6fd", plaza: "#e7e5e4", leaves: [0.3, 0.55] },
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
    tagline: "브라우저에서 바로 실행하며 배우는 파이썬",
    courseId: "python",
    moreCourses: ["python-play"],
    courseBuilding: { label: "파이썬 강의동", emoji: "🐍", color: "#fde68a", roof: "#ca8a04" },
    theme: { ground: "#a5d8c3", sky: "#c7d2fe", plaza: "#e2e8f0", leaves: [0.42, 0.45] },
    games: ["bugs", "output", "parsons", "typing", "robot"],
    npcs: [
      { name: "도윤", color: "#60a5fa", hat: "cap", line: "print(\"Hello\") 😎" },
      { name: "서연", color: "#f472b6", hat: "beanie", line: "로봇 길찾기 5단계 깼다!" },
      { name: "민준", color: "#fbbf24", hat: "grad", line: "파이썬 수료증 받았어 🎓" },
      { name: "Ada", color: "#34d399", hat: "none", line: "버그는 친구야 🐞" },
    ],
  },
};

/** Every course taught in a hall: the main one first. */
export function hallCourseIds(hall: Hall): CourseId[] {
  return [hall.courseId, ...(hall.moreCourses ?? [])];
}

export const HALL_LIST: Hall[] = [HALLS.conversation, HALLS.coding];

export function isHallId(x: unknown): x is HallId {
  return x === "conversation" || x === "coding";
}

export function otherHall(id: HallId): Hall {
  return id === "conversation" ? HALLS.coding : HALLS.conversation;
}
