"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useStore } from "./store";
import { usePeers } from "./multiplayer";
import { useAdventure } from "./adventure";
import { isRestoring } from "./account/restoring";
import { addLearnDay, learnReward, learnStreak } from "./streak";
import { today, untilMidnight, yesterday } from "./retention-parts/dates";
import { ATTENDANCE_REWARDS, attendanceReward } from "./retention-parts/attendance";
import { TITLES, levelOf, levelUpReward, titleOf, xpForLevel } from "./retention-parts/levels";
import { MISSION_BONUS, MISSION_REWARD, MISSIONS, pickMissions, type Counter, type MissionDef } from "./retention-parts/missions";
import { ACHIEVEMENTS, type Achievement } from "./retention-parts/achievements";

export { today, untilMidnight, ATTENDANCE_REWARDS, attendanceReward, TITLES, levelOf, levelUpReward, titleOf, xpForLevel, MISSION_BONUS, MISSION_REWARD, MISSIONS, ACHIEVEMENTS };
export type { Counter, Achievement };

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
const LEARNING = new Set<Counter>(["book", "pizza", "lab", "story", "cook", "ai", "library", "math", "history", "code", "econ", "trivia", "extra"]);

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
