"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useStore } from "./store";
import { usePeers } from "./multiplayer";
import { LANDMARKS } from "./landmarks";
import { useAdventure } from "./adventure";
import { useContent } from "./content-client";
import { COURSE_IDS } from "./content";
import { roomCollection } from "./room";
import { isRestoring } from "./account/restoring";
import { addLearnDay, learnReward, learnStreak } from "./streak";

/* ------------------------------------------------------------------ */
/* Dates                                                               */
/* ------------------------------------------------------------------ */

/** Local calendar day, e.g. "2026-12-15". A new day starts at local midnight. */
export function today(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function yesterday() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return today(d);
}
/** "3시간 12분" until local midnight. */
export function untilMidnight() {
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  const mins = Math.max(1, Math.ceil((next.getTime() - now.getTime()) / 60000));
  const h = Math.floor(mins / 60);
  return h ? `${h}시간 ${mins % 60}분` : `${mins}분`;
}

/* ------------------------------------------------------------------ */
/* Attendance                                                          */
/* ------------------------------------------------------------------ */

/** Coins for day 1..7 of a streak week. Day 7 is the big one; then it repeats. */
export const ATTENDANCE_REWARDS = [10, 15, 20, 25, 30, 40, 100];
export const attendanceReward = (streak: number) => ATTENDANCE_REWARDS[(streak - 1) % 7];

/* ------------------------------------------------------------------ */
/* Levels                                                              */
/* ------------------------------------------------------------------ */

/** XP comes from every coin you earn (buying things doesn't take XP away). */
export function xpForLevel(level: number) {
  // total XP needed to reach `level` (level 1 = 0)
  return 25 * (level - 1) * level;
}
export function levelOf(xp: number) {
  let lv = 1;
  while (xp >= xpForLevel(lv + 1)) lv++;
  return lv;
}
export const TITLES: { from: number; title: string; emoji: string }[] = [
  { from: 1, title: "새싹 학생", emoji: "🌱" },
  { from: 3, title: "열공 학생", emoji: "📚" },
  { from: 5, title: "우등생", emoji: "⭐" },
  { from: 8, title: "장학생", emoji: "🏅" },
  { from: 12, title: "학원 박사", emoji: "🎓" },
  { from: 16, title: "전설의 학생", emoji: "👑" },
];
export function titleOf(level: number) {
  return [...TITLES].reverse().find((t) => level >= t.from)!;
}
export const levelUpReward = (level: number) => level * 10;

/* ------------------------------------------------------------------ */
/* Daily missions                                                      */
/* ------------------------------------------------------------------ */

export type Counter = "game" | "game50" | "lesson" | "landmark" | "stamp" | "chat" | "emote" | "coins" | "shop" | "hall" | "fish" | "golf" | "retro" | "book" | "pizza" | "lab" | "water" | "surf" | "band" | "jam" | "bottle" | "story";

type MissionDef = { id: string; counter: Counter; target: number; text: string; emoji: string; available?: () => boolean };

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
  { id: "lab1", counter: "lab", target: 1, text: "과학 실험실에서 궁금증 1개 풀기", emoji: "🧪" },
  { id: "water1", counter: "water", target: 1, text: "과학 실험실 화분에 물 주기", emoji: "🪴" },
  { id: "golf2", counter: "golf", target: 2, text: "놀이섬에서 파크 골프 2홀 치기", emoji: "⛳" },
  { id: "surf2", counter: "surf", target: 2, text: "바닷가에서 서핑 2번 타기", emoji: "🏄" },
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
function pickMissions(day: string): string[] {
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

/* ------------------------------------------------------------------ */
/* Achievements                                                        */
/* ------------------------------------------------------------------ */

type Snapshot = { r: RetentionState; s: ReturnType<typeof useStore.getState> };
export type Achievement = { id: string; emoji: string; name: string; desc: string; reward: number; goal: number; value: (x: Snapshot) => number };

const certs = (x: Snapshot) => Object.keys(x.s.certificates).length;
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
  { id: "lab1", emoji: "🧪", name: "첫 실험", desc: "과학 실험실에서 궁금증 1개 풀기", reward: 15, goal: 1, value: (x) => x.r.counters.lab ?? 0 },
  { id: "water20", emoji: "🪴", name: "초록 손", desc: "화분에 물 20번 주기", reward: 80, goal: 20, value: (x) => x.r.counters.water ?? 0 },
  { id: "golf1", emoji: "⛳", name: "첫 홀", desc: "파크 골프 1홀 마치기", reward: 15, goal: 1, value: (x) => x.r.counters.golf ?? 0 },
  { id: "golf45", emoji: "🏌️", name: "필드의 단골", desc: "파크 골프 45홀 마치기", reward: 100, goal: 45, value: (x) => x.r.counters.golf ?? 0 },
  { id: "surf1", emoji: "🏄", name: "첫 파도", desc: "서핑 1번 타기", reward: 15, goal: 1, value: (x) => x.r.counters.surf ?? 0 },
  { id: "surf30", emoji: "🌊", name: "파도의 친구", desc: "서핑 30번 타기", reward: 80, goal: 30, value: (x) => x.r.counters.surf ?? 0 },
  { id: "band1", emoji: "🎵", name: "첫 무대", desc: "광장 무대에서 1번 연주하기", reward: 15, goal: 1, value: (x) => x.r.counters.band ?? 0 },
  { id: "jam5", emoji: "🎼", name: "우리는 밴드", desc: "친구와 합주한 날 5일", reward: 80, goal: 5, value: (x) => x.r.counters.jam ?? 0 },
  { id: "bottle1", emoji: "🍾", name: "첫 편지", desc: "바다에서 유리병 편지 1개 찾기", reward: 15, goal: 1, value: (x) => x.r.counters.bottle ?? 0 },
  { id: "bottle40", emoji: "⛵", name: "바다의 우체부", desc: "유리병 편지 40개 찾기", reward: 100, goal: 40, value: (x) => x.r.counters.bottle ?? 0 },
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

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

type RetentionState = {
  xp: number;
  lastCheckIn: string | null;
  streak: number;
  bestStreak: number;
  totalDays: number;
  missionDay: string | null;
  missionIds: string[];
  progress: Partial<Record<Counter, number>>; // today's counters
  hallsToday: string[];
  missionClaimed: string[];
  bonusClaimed: boolean;
  missionsDone: number;
  counters: Partial<Record<Counter, number>>; // lifetime counters
  achClaimed: string[];
  learnDays: string[]; // days something was learned, see lib/streak.ts
  levelUp: number | null; // level just reached (UI banner)
  learned: { streak: number; coins: number } | null; // first thing learned today (UI banner)
};

type Actions = {
  ensureDay: () => void;
  checkIn: () => number; // coins paid, 0 if already
  track: (c: Counter, n?: number) => void;
  claimMission: (id: string) => void;
  claimBonus: () => void;
  claimAchievement: (id: string) => void;
  addXp: (n: number) => void;
  clearLevelUp: () => void;
  learn: () => void; // something was learned: only the first time each day counts
  clearLearned: () => void;
};

/** Counters that are learning, not just play. Lessons, monsters, exams and field missions call `learn` themselves. */
const LEARNING = new Set<Counter>(["book", "pizza", "lab", "story"]);

const initial: RetentionState = {
  xp: 0,
  lastCheckIn: null,
  streak: 0,
  bestStreak: 0,
  totalDays: 0,
  missionDay: null,
  missionIds: [],
  progress: {},
  hallsToday: [],
  missionClaimed: [],
  bonusClaimed: false,
  missionsDone: 0,
  counters: {},
  achClaimed: [],
  learnDays: [],
  levelUp: null,
  learned: null,
};

export const useRetention = create<RetentionState & Actions>()(
  persist(
    (set, get) => ({
      ...initial,
      ensureDay: () => {
        const d = today();
        if (get().missionDay === d) return;
        set({ missionDay: d, missionIds: pickMissions(d), progress: {}, hallsToday: [], missionClaimed: [], bonusClaimed: false });
      },
      checkIn: () => {
        const s = get();
        const d = today();
        if (s.lastCheckIn === d) return 0;
        const streak = s.lastCheckIn === yesterday() ? s.streak + 1 : 1;
        set({ lastCheckIn: d, streak, bestStreak: Math.max(s.bestStreak, streak), totalDays: s.totalDays + 1 });
        const coins = attendanceReward(streak);
        useStore.getState().addCoins(coins, `출석 ${streak}일째!`);
        return coins;
      },
      track: (c, n = 1) => {
        get().ensureDay();
        const s = get();
        set({
          progress: { ...s.progress, [c]: (s.progress[c] ?? 0) + n },
          counters: { ...s.counters, [c]: (s.counters[c] ?? 0) + n },
        });
        if (LEARNING.has(c)) get().learn();
      },
      claimMission: (id) => {
        const s = get();
        const m = MISSIONS.find((x) => x.id === id);
        if (!m || s.missionClaimed.includes(id) || !s.missionIds.includes(id)) return;
        if ((s.progress[m.counter] ?? 0) < m.target) return;
        set({ missionClaimed: [...s.missionClaimed, id], missionsDone: s.missionsDone + 1 });
        useStore.getState().addCoins(MISSION_REWARD, "미션 완료! 🎯");
      },
      claimBonus: () => {
        const s = get();
        if (s.bonusClaimed || s.missionIds.some((id) => !s.missionClaimed.includes(id))) return;
        set({ bonusClaimed: true });
        useStore.getState().addCoins(MISSION_BONUS, "오늘의 보물상자! 🎁");
      },
      claimAchievement: (id) => {
        const a = ACHIEVEMENTS.find((x) => x.id === id);
        const s = get();
        if (!a || s.achClaimed.includes(id) || a.value({ r: s, s: useStore.getState() }) < a.goal) return;
        set({ achClaimed: [...s.achClaimed, id] });
        useStore.getState().addCoins(a.reward, `업적 달성: ${a.name} ${a.emoji}`);
      },
      addXp: (n) => {
        const before = levelOf(get().xp);
        const xp = get().xp + n;
        const after = levelOf(xp);
        set({ xp, ...(after > before ? { levelUp: after } : {}) });
        if (after > before) {
          // pay after this coin event finishes so the toast isn't overwritten
          setTimeout(() => useStore.getState().addCoins(levelUpReward(after), `레벨 ${after} 달성 보상!`), 2600);
        }
      },
      clearLevelUp: () => set({ levelUp: null }),
      learn: () => {
        const day = today();
        const before = get().learnDays;
        if (before.includes(day)) return;
        const learnDays = addLearnDay(before, day);
        const streak = learnStreak(learnDays, day);
        const coins = learnReward(streak);
        set({ learnDays, learned: { streak, coins } });
        useStore.getState().addCoins(coins); // the banner shows them
      },
      clearLearned: () => set({ learned: null }),
    }),
    {
      name: "metaverse-academy-retention-v1",
      partialize: (s) => {
        const { levelUp: _banner, learned: _banner2, ...rest } = s;
        void [_banner, _banner2];
        return Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== "function")) as Partial<RetentionState>;
      },
    },
  ),
);

/* ------------------------------------------------------------------ */
/* Derived                                                             */
/* ------------------------------------------------------------------ */

export function todaysMissions(r: RetentionState) {
  return r.missionIds
    .map((id) => MISSIONS.find((m) => m.id === id))
    .filter((m): m is MissionDef => !!m)
    .map((m) => {
      const value = Math.min(m.target, r.progress[m.counter] ?? 0);
      return { ...m, value, done: value >= m.target, claimed: r.missionClaimed.includes(m.id) };
    });
}

/** How many rewards are waiting to be picked up (red dot on the HUD button). */
export function pendingCount(r: RetentionState, s: ReturnType<typeof useStore.getState>) {
  const day = today();
  let n = r.lastCheckIn === day ? 0 : 1;
  if (r.missionDay === day) {
    const ms = todaysMissions(r);
    n += ms.filter((m) => m.done && !m.claimed).length;
    if (!r.bonusClaimed && ms.length > 0 && ms.every((m) => m.claimed)) n++;
  }
  n += ACHIEVEMENTS.filter((a) => !r.achClaimed.includes(a.id) && a.value({ r, s }) >= a.goal).length;
  return n;
}

/* ------------------------------------------------------------------ */
/* Tracking: watch the main store instead of touching every feature   */
/* ------------------------------------------------------------------ */

let installed = false;
export function installTracking() {
  if (installed) return () => {};
  installed = true;
  const r = () => useRetention.getState();
  r().ensureDay();

  const hallNow = useStore.getState().hallId;
  if (!r().hallsToday.includes(hallNow)) {
    useRetention.setState({ hallsToday: [...r().hallsToday, hallNow] });
    r().track("hall");
  }

  const unsubMain = useStore.subscribe((st, prev) => {
    if (isRestoring()) return; // progress loaded from the account was already counted
    if (st.coins > prev.coins) {
      const gained = st.coins - prev.coins;
      r().track("coins", gained);
      r().addXp(gained);
    }
    const lessons = Object.keys(st.completedLessons).length - Object.keys(prev.completedLessons).length;
    if (lessons > 0) r().track("lesson", lessons);
    if (Object.keys(st.certificates).length > Object.keys(prev.certificates).length) r().learn();
    if (st.stamps.length > prev.stamps.length) r().track("stamp", st.stamps.length - prev.stamps.length);
    if (st.emote && st.emote !== prev.emote) r().track("emote");
    if (st.panel !== prev.panel) {
      if (st.panel === "shop") r().track("shop");
      if (st.panel?.startsWith("landmark:")) r().track("landmark");
    }
    if (st.hallId !== prev.hallId) {
      r().ensureDay();
      if (!r().hallsToday.includes(st.hallId)) {
        useRetention.setState({ hallsToday: [...r().hallsToday, st.hallId] });
        r().track("hall");
      }
    }
  });

  const unsubField = useAdventure.subscribe((a, prev) => {
    if (!isRestoring() && a.fieldDone.length > prev.fieldDone.length) r().learn();
  });

  let seenChat = new Set(usePeers.getState().chat.map((c) => c.id));
  const unsubChat = usePeers.subscribe((p) => {
    for (const line of p.chat) {
      if (seenChat.has(line.id)) continue;
      if (line.from === p.myId) r().track("chat");
    }
    seenChat = new Set(p.chat.map((c) => c.id));
  });

  // a new day can start while the page is open
  const timer = setInterval(() => r().ensureDay(), 60_000);

  return () => {
    installed = false;
    unsubMain();
    unsubField();
    unsubChat();
    clearInterval(timer);
  };
}

/** Called by finishGame for every finished round. */
export function trackGame(score: number) {
  const r = useRetention.getState();
  r.track("game");
  if (score >= 50) r.track("game50");
}
