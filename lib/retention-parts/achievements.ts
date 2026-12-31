import { useAdventure } from "../adventure";
import { LANDMARKS } from "../landmarks";
import { roomCollection } from "../room";
import type { useStore } from "../store";
import { levelOf } from "./levels";
import type { Counter } from "./missions";

export type AchievementSnapshot = {
  r: {
    xp: number;
    bestStreak: number;
    totalDays: number;
    missionsDone: number;
    counters: Partial<Record<Counter, number>>;
  };
  s: ReturnType<typeof useStore.getState>;
};

export type Achievement = {
  id: string;
  emoji: string;
  name: string;
  desc: string;
  reward: number;
  goal: number;
  value: (x: AchievementSnapshot) => number;
};

const certs = (x: AchievementSnapshot) => Object.keys(x.s.certificates).length;

export const ACHIEVEMENTS: Achievement[] = [
  { id: "lesson1", emoji: "✏️", name: "첫걸음", desc: "강의 1개 완료", reward: 20, goal: 1, value: (x) => Object.keys(x.s.completedLessons).length },
  { id: "lesson10", emoji: "📚", name: "책벌레", desc: "강의 10개 완료", reward: 60, goal: 10, value: (x) => Object.keys(x.s.completedLessons).length },
  { id: "cert1", emoji: "🎓", name: "첫 수료증", desc: "과정 하나 수료", reward: 100, goal: 1, value: certs },
  { id: "cert2", emoji: "🏆", name: "두 마리 토끼", desc: "영어·파이썬 모두 수료", reward: 200, goal: 2, value: certs },
  { id: "game10", emoji: "🎮", name: "게임 입문", desc: "미니게임 10판", reward: 30, goal: 10, value: (x) => x.r.counters.game ?? 0 },
  { id: "game50", emoji: "🕹️", name: "게임 고수", desc: "미니게임 50판", reward: 100, goal: 50, value: (x) => x.r.counters.game ?? 0 },
  { id: "allgames", emoji: "🧭", name: "다 해봤어", desc: "미니게임 10종 모두 해 보기", reward: 80, goal: 10, value: (x) => Object.keys(x.s.bestScores).length },
  { id: "stamp5", emoji: "🛂", name: "여행자", desc: "여권 도장 5개", reward: 40, goal: 5, value: (x) => x.s.stamps.length },
  { id: "stampAll", emoji: "🌏", name: "세계 일주", desc: `여권 도장 ${LANDMARKS.length}개 전부`, reward: 150, goal: LANDMARKS.length, value: (x) => x.s.stamps.length },
  { id: "postcard1", emoji: "💌", name: "첫 엽서", desc: "명소 사진 엽서 1장 만들기", reward: 15, goal: 1, value: () => useAdventure.getState().postcards.length },
  { id: "postcard20", emoji: "📮", name: "엽서 수집가", desc: "명소 20곳의 엽서 만들기", reward: 80, goal: 20, value: () => useAdventure.getState().postcards.length },
  { id: "fish1", emoji: "🎣", name: "첫 손맛", desc: "낚시터에서 1번 낚기", reward: 15, goal: 1, value: (x) => x.r.counters.fish ?? 0 },
  { id: "fish50", emoji: "🐟", name: "강태공", desc: "낚시터에서 50번 낚기", reward: 100, goal: 50, value: (x) => x.r.counters.fish ?? 0 },
  { id: "retro1", emoji: "🪀", name: "골목대장", desc: "옛날 놀이 1판", reward: 15, goal: 1, value: (x) => x.r.counters.retro ?? 0 },
  { id: "retro30", emoji: "🪨", name: "추억 부자", desc: "옛날 놀이 30판", reward: 80, goal: 30, value: (x) => x.r.counters.retro ?? 0 },
  { id: "book1", emoji: "📖", name: "첫 그림책", desc: "영어 그림책 1권 읽기", reward: 15, goal: 1, value: (x) => x.r.counters.book ?? 0 },
  { id: "book20", emoji: "🌳", name: "그림책 나무지기", desc: "영어 그림책 20번 읽기", reward: 80, goal: 20, value: (x) => x.r.counters.book ?? 0 },
  { id: "pizza1", emoji: "🍕", name: "개업 축하", desc: "피자 가게 1번 열기", reward: 15, goal: 1, value: (x) => x.r.counters.pizza ?? 0 },
  { id: "pizza20", emoji: "👨‍🍳", name: "동네 맛집", desc: "피자 가게 20번 열기", reward: 80, goal: 20, value: (x) => x.r.counters.pizza ?? 0 },
  { id: "cook1", emoji: "🍳", name: "꼬마 요리사", desc: "요리관에서 요리 1번 만들기", reward: 15, goal: 1, value: (x) => x.r.counters.cook ?? 0 },
  { id: "cook24", emoji: "🍽️", name: "세계의 맛", desc: "요리관에서 요리 24번 만들기", reward: 80, goal: 24, value: (x) => x.r.counters.cook ?? 0 },
  { id: "library1", emoji: "📚", name: "도서관 회원", desc: "도서관에서 이야기 1편 읽기", reward: 15, goal: 1, value: (x) => x.r.counters.library ?? 0 },
  { id: "library24", emoji: "🦉", name: "부엉이 독서가", desc: "도서관에서 이야기 24번 읽기", reward: 80, goal: 24, value: (x) => x.r.counters.library ?? 0 },
  { id: "econ1", emoji: "🪙", name: "첫 장사", desc: "경제관에서 활동 1개 마치기", reward: 15, goal: 1, value: (x) => x.r.counters.econ ?? 0 },
  { id: "econ20", emoji: "🐷", name: "알뜰 박사", desc: "경제관에서 활동 20번 마치기", reward: 80, goal: 20, value: (x) => x.r.counters.econ ?? 0 },
  { id: "trivia1", emoji: "💡", name: "반짝 전구", desc: "상식관에서 1판 풀기", reward: 15, goal: 1, value: (x) => x.r.counters.trivia ?? 0 },
  { id: "trivia30", emoji: "🧐", name: "척척박사", desc: "상식관에서 30판 풀기", reward: 80, goal: 30, value: (x) => x.r.counters.trivia ?? 0 },
  { id: "extra1", emoji: "🪁", name: "첫 체험", desc: "체험 마당에서 활동 1번 하기", reward: 15, goal: 1, value: (x) => x.r.counters.extra ?? 0 },
  { id: "extra30", emoji: "🎡", name: "체험 대장", desc: "체험 마당에서 활동 30번 하기", reward: 80, goal: 30, value: (x) => x.r.counters.extra ?? 0 },
  { id: "lab1", emoji: "🧪", name: "첫 실험", desc: "과학 실험실에서 궁금증 1개 풀기", reward: 15, goal: 1, value: (x) => x.r.counters.lab ?? 0 },
  { id: "history1", emoji: "⏳", name: "시간 여행자", desc: "역사관에서 활동 1번 마치기", reward: 15, goal: 1, value: (x) => x.r.counters.history ?? 0 },
  { id: "history25", emoji: "🏛️", name: "꼬마 역사가", desc: "역사관에서 활동 25번 마치기", reward: 80, goal: 25, value: (x) => x.r.counters.history ?? 0 },
  { id: "ai1", emoji: "🤖", name: "AI 선생님", desc: "AI관에서 활동 1개 마치기", reward: 15, goal: 1, value: (x) => x.r.counters.ai ?? 0 },
  { id: "math1", emoji: "🧮", name: "셈의 시작", desc: "수학관 놀이 1판 하기", reward: 15, goal: 1, value: (x) => x.r.counters.math ?? 0 },
  { id: "math30", emoji: "📐", name: "꼬마 수학자", desc: "수학관 놀이 30판 하기", reward: 80, goal: 30, value: (x) => x.r.counters.math ?? 0 },
  { id: "water20", emoji: "🪴", name: "초록 손", desc: "화분에 물 20번 주기", reward: 80, goal: 20, value: (x) => x.r.counters.water ?? 0 },
  { id: "golf1", emoji: "⛳", name: "첫 홀", desc: "파크 골프 1홀 마치기", reward: 15, goal: 1, value: (x) => x.r.counters.golf ?? 0 },
  { id: "golf45", emoji: "🏌️", name: "필드의 단골", desc: "파크 골프 45홀 마치기", reward: 100, goal: 45, value: (x) => x.r.counters.golf ?? 0 },
  { id: "surf1", emoji: "🏄", name: "첫 파도", desc: "서핑 1번 타기", reward: 15, goal: 1, value: (x) => x.r.counters.surf ?? 0 },
  { id: "surf30", emoji: "🌊", name: "파도의 친구", desc: "서핑 30번 타기", reward: 80, goal: 30, value: (x) => x.r.counters.surf ?? 0 },
  { id: "band1", emoji: "🎵", name: "첫 무대", desc: "광장 무대에서 1번 연주하기", reward: 15, goal: 1, value: (x) => x.r.counters.band ?? 0 },
  { id: "jam5", emoji: "🎼", name: "우리는 밴드", desc: "친구와 합주한 날 5일", reward: 80, goal: 5, value: (x) => x.r.counters.jam ?? 0 },
  { id: "bottle1", emoji: "🍾", name: "첫 편지", desc: "바다에서 유리병 편지 1개 찾기", reward: 15, goal: 1, value: (x) => x.r.counters.bottle ?? 0 },
  { id: "bottle40", emoji: "⛵", name: "바다의 우체부", desc: "유리병 편지 40개 찾기", reward: 100, goal: 40, value: (x) => x.r.counters.bottle ?? 0 },
  { id: "snorkel1", emoji: "🤿", name: "산호초 첫 탐험", desc: "스노클링으로 바다 생물 1번 관찰하기", reward: 15, goal: 1, value: (x) => x.r.counters.snorkel ?? 0 },
  { id: "snorkel25", emoji: "🐠", name: "바닷속 박사", desc: "스노클링으로 바다 생물 25번 관찰하기", reward: 80, goal: 25, value: (x) => x.r.counters.snorkel ?? 0 },
  { id: "dive1", emoji: "🌊", name: "첫 잠수", desc: "잠수함에서 바다 생물 사진 1장 찍기", reward: 15, goal: 1, value: (x) => x.r.counters.dive ?? 0 },
  { id: "dive40", emoji: "🔱", name: "심해 탐험가", desc: "잠수함에서 바다 생물 사진 40장 찍기", reward: 100, goal: 40, value: (x) => x.r.counters.dive ?? 0 },
  { id: "whale1", emoji: "🐋", name: "고래와의 만남", desc: "배를 타고 바다 동물 1번 관찰하기", reward: 15, goal: 1, value: (x) => x.r.counters.whale ?? 0 },
  { id: "whale20", emoji: "🐬", name: "해양 탐험대장", desc: "배를 타고 바다 동물 20번 관찰하기", reward: 90, goal: 20, value: (x) => x.r.counters.whale ?? 0 },
  { id: "swim1", emoji: "🏊", name: "첫 바다 수영", desc: "바다 수영 부표 레이스 1번 하기", reward: 15, goal: 1, value: (x) => x.r.counters.swim ?? 0 },
  { id: "swim20", emoji: "🏅", name: "바다의 수영왕", desc: "바다 수영 부표 레이스 20번 하기", reward: 80, goal: 20, value: (x) => x.r.counters.swim ?? 0 },
  { id: "cleanup1", emoji: "🐚", name: "해변의 보물", desc: "조개 줍기·바다 정화 1번 하기", reward: 15, goal: 1, value: (x) => x.r.counters.cleanup ?? 0 },
  { id: "cleanup30", emoji: "♻️", name: "푸른 바다 지킴이", desc: "조개 줍기·바다 정화 30번 하기", reward: 90, goal: 30, value: (x) => x.r.counters.cleanup ?? 0 },
  { id: "story1", emoji: "📖", name: "마을의 새 친구", desc: "마을 이야기 1장 마치기", reward: 15, goal: 1, value: (x) => x.r.counters.story ?? 0 },
  { id: "story7", emoji: "🗼", name: "바다를 밝힌 사람", desc: "마을 이야기 \"꺼진 등대\" 끝까지 마치기", reward: 100, goal: 7, value: (x) => x.r.counters.story ?? 0 },
  { id: "streak3", emoji: "🔥", name: "작심삼일 돌파", desc: "3일 연속 출석", reward: 30, goal: 3, value: (x) => x.r.bestStreak },
  { id: "streak7", emoji: "💎", name: "개근상", desc: "7일 연속 출석", reward: 100, goal: 7, value: (x) => x.r.bestStreak },
  { id: "days30", emoji: "📅", name: "단골 학생", desc: "총 30일 출석", reward: 200, goal: 30, value: (x) => x.r.totalDays },
  { id: "missions10", emoji: "🎯", name: "미션 해결사", desc: "일일 미션 10개 완료", reward: 60, goal: 10, value: (x) => x.r.missionsDone },
  { id: "level5", emoji: "⭐", name: "우등생", desc: "레벨 5 달성", reward: 50, goal: 5, value: (x) => levelOf(x.r.xp) },
  { id: "level10", emoji: "🌟", name: "장학생", desc: "레벨 10 달성", reward: 150, goal: 10, value: (x) => levelOf(x.r.xp) },
  { id: "shop1", emoji: "🛍️", name: "첫 쇼핑", desc: "상점에서 아이템 사기", reward: 15, goal: 1, value: (x) => x.s.owned.length },
  { id: "room10", emoji: "🛋️", name: "우리 집 자랑", desc: "내 방 가구·벽지 10개 모으기", reward: 50, goal: 10, value: (x) => roomCollection(x.s.owned) },
  { id: "chat10", emoji: "💬", name: "수다쟁이", desc: "채팅 10번", reward: 30, goal: 10, value: (x) => x.r.counters.chat ?? 0 },
];
