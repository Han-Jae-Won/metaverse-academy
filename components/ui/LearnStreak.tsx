"use client";

import { useEffect, type CSSProperties } from "react";
import { today, useRetention } from "@/lib/retention";
import { learnStreak, learnWeek } from "@/lib/streak";

export function useLearnStreak() {
  const days = useRetention((r) => r.learnDays);
  const day = today();
  return { streak: learnStreak(days, day), learnedToday: days.includes(day), week: learnWeek(days, day) };
}

/** Monday to Sunday, a flame on every day something was learned. */
function Week({ stampToday = false }: { stampToday?: boolean }) {
  const { week } = useLearnStreak();
  return (
    <span className="flex shrink-0 gap-0.5 sm:gap-1" role="img" aria-label={`이번 주 학습한 날: ${week.filter((d) => d.learned).map((d) => d.name).join(", ") || "아직 없음"}`}>
      {week.map((d) => (
        <span key={d.name} className="flex flex-col items-center text-[11px] font-semibold leading-tight">
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-full text-sm ${d.learned ? "bg-orange-400" : "bg-current/15"} ${d.when === "today" ? "ring-2 ring-orange-400" : ""}`}
          >
            {d.learned && <span className={d.when === "today" && stampToday ? "stamp-in" : ""}>🔥</span>}
          </span>
          {d.name}
        </span>
      ))}
    </span>
  );
}

/** The streak in one line, with this week beside it. */
export function LearnStreak({ className = "" }: { className?: string }) {
  const { streak, learnedToday } = useLearnStreak();
  return (
    <div className={`flex items-center justify-between gap-3 ${className}`}>
      <div className="min-w-0 break-keep">
        <div className="whitespace-nowrap font-bold">{streak > 0 ? `연속 학습 ${streak}일` : "연속 학습"}</div>
        <div className="text-sm opacity-85">{learnedToday ? "오늘 학습을 마쳤어요" : `오늘 배우면 ${streak + 1}일째`}</div>
      </div>
      <Week />
    </div>
  );
}

const SPARKS = Array.from({ length: 12 }, (_, i) => ({ "--turn": `${i * 30}deg`, background: ["#fb923c", "#facc15", "#34d399"][i % 3] }) as CSSProperties);

/** Shown for a moment after the first thing learned each day. */
export function StreakBanner() {
  const learned = useRetention((r) => r.learned);
  useEffect(() => {
    if (!learned) return;
    const t = setTimeout(() => useRetention.getState().clearLearned(), 3600);
    return () => clearTimeout(t);
  }, [learned]);

  if (!learned) return null;
  const { streak, coins } = learned;
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center p-4" role="status" data-streak={streak}>
      <div className="glass-dark rise flex flex-col items-center rounded-3xl px-8 py-6 text-center short:py-3">
        <div className="relative">
          {SPARKS.map((style, i) => (
            <span key={i} className="streak-spark" style={style} />
          ))}
          <div className="streak-flame text-6xl short:text-4xl">🔥</div>
        </div>
        <div className="mt-2 text-3xl font-extrabold short:text-2xl">{streak > 1 ? `연속 학습 ${streak}일!` : "오늘 학습 완료!"}</div>
        <div className="mb-3 mt-1 font-semibold">
          {streak % 7 === 0 ? "일주일을 채웠어요" : "오늘 학습 보상"} 🪙 +{coins}
        </div>
        <Week stampToday />
      </div>
    </div>
  );
}
