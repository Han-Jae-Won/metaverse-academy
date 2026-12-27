import type { CourseId } from "../courses";
import { useContent } from "../content-client";
import type { HallId } from "../halls";
import { VISITORS, VISITOR_REWARD } from "../mindGarden";
import { withMood, type MoodId } from "../moods";
import { today } from "./days";
import type { Learning } from "./saved";

const SERIAL_CODE: Partial<Record<CourseId, string>> = { english: "EN", "english-talk": "ET", "english-grammar": "EG", "english-toeic": "TO", python: "PY", "python-play": "PP", algorithm: "AL", sql: "SQ" };

export type LearningActions = {
  completeLesson: (lessonId: string) => void;
  recordFinal: (courseId: CourseId, ratio: number) => void;
  recordGame: (game: string, score: number) => void;
  setLastHall: (h: HallId) => void;
  stamp: (landmarkId: string, reward: number) => boolean;
  collectAnimal: (id: string, reward: number, total: number, bonus: number) => boolean;
  logMeditation: (minutes: number) => void;
  addJournal: (items: string[]) => void;
  removeJournal: (index: number) => void;
  setMood: (id: MoodId) => void;
  completeStudy: (minutes: number, reward: number) => void;
  recordOxWin: (reward: number) => void;
  rewardGuestbook: () => boolean;
};

type Get = () => Learning & { addCoins: (n: number, reason?: string) => void; showToast: (msg: string) => void };

/** `set` takes only this part's fields: rewards go through addCoins, so coins are counted in one place. */
export const learningActions = (set: (change: Partial<Learning>) => void, get: Get): LearningActions => ({
  completeLesson: (lessonId) => {
    if (get().completedLessons[lessonId]) return;
    set({ completedLessons: { ...get().completedLessons, [lessonId]: true } });
    get().addCoins(useContent.getState().content.settings.lessonReward, "강의 완료!");
  },
  recordFinal: (courseId, ratio) => {
    const s = get();
    const best = Math.max(ratio, s.finalScores[courseId] ?? 0);
    set({ finalScores: { ...s.finalScores, [courseId]: best } });
    const settings = useContent.getState().content.settings;
    if (ratio >= settings.finalPassRatio && !s.certificates[courseId] && progressOf(courseId, s.completedLessons) === 1) {
      const serial = `MA-${SERIAL_CODE[courseId] ?? "XX"}-${Date.now().toString(36).toUpperCase()}`;
      set({
        certificates: {
          ...get().certificates,
          [courseId]: { courseId, issuedAt: new Date().toISOString(), serial, score: Math.round(ratio * 100) },
        },
      });
      get().addCoins(settings.courseReward, "수료 축하해요! 🎓");
    }
  },
  recordGame: (game, score) => {
    const b = get().bestScores;
    if (score > (b[game] ?? 0)) set({ bestScores: { ...b, [game]: score } });
  },
  setLastHall: (lastHall) => set({ lastHall }),
  collectAnimal: (id, reward, total, bonus) => {
    const s = get();
    if (s.animals.includes(id)) return false;
    const animals = [...s.animals, id];
    set({ animals });
    s.addCoins(reward, "도감 등록! 📖");
    if (animals.length === total) setTimeout(() => get().addCoins(bonus, "동물 도감 완성! 🏆"), 1200);
    return true;
  },
  logMeditation: (minutes) => {
    const s = get();
    const t = today();
    const first = !s.meditation.days.includes(t);
    const days = first ? [...s.meditation.days, t] : s.meditation.days;
    set({ meditation: { days, minutes: s.meditation.minutes + minutes } });
    if (first) {
      s.addCoins(10, "오늘의 명상 완료, 연못에 연꽃이 피었어요 🪷");
      const visitor = VISITORS.find((v) => v.days === days.length);
      if (visitor) setTimeout(() => get().addCoins(VISITOR_REWARD, `${visitor.line} ${visitor.emoji}`), 2600);
    }
    else s.showToast("🧘 잘했어요. 마음이 편안해졌나요?");
  },
  addJournal: (items) => {
    const s = get();
    const t = today();
    const first = !s.journal.some((j) => j.date === t);
    set({ journal: [{ date: t, items }, ...s.journal].slice(0, 60) });
    if (first) s.addCoins(5, "감사 일기 작성 📝");
    else s.showToast("📝 일기를 저장했어요");
  },
  removeJournal: (index) => {
    const { journal } = get();
    const gone = journal[index];
    if (!gone) return;
    // today's stays as an empty page, so writing again is not a second "first of the day"
    const last = gone.date === today() && journal.filter((j) => j.date === gone.date).length === 1;
    set({ journal: last ? journal.map((j, i) => (i === index ? { ...j, items: [] } : j)) : journal.filter((_, i) => i !== index) });
  },
  setMood: (id) => set({ moods: withMood(get().moods, today(), id) }),
  completeStudy: (minutes, reward) => {
    const s = get();
    set({ studyMinutes: s.studyMinutes + minutes, studySessions: s.studySessions + 1 });
    get().addCoins(reward, `${minutes}분 뽀모도로 집중 완료! 📖`);
  },
  recordOxWin: (reward) => {
    set({ oxWins: get().oxWins + 1 });
    get().addCoins(reward, "정시 OX 퀴즈 정답! ⭕");
  },
  rewardGuestbook: () => {
    const t = today();
    if (get().guestbookDay === t) return false;
    set({ guestbookDay: t });
    get().addCoins(10, "오늘의 방명록 작성! ✍️");
    return true;
  },
  stamp: (id, reward) => {
    if (get().stamps.includes(id)) return false;
    set({ stamps: [...get().stamps, id] });
    get().addCoins(reward, "여권 도장 획득! 🛂");
    return true;
  },
});

export function progressOf(courseId: CourseId, completed: Record<string, true>): number {
  const lessons = useContent.getState().content.courses[courseId].lessons;
  return lessons.filter((l) => completed[l.id]).length / lessons.length;
}
