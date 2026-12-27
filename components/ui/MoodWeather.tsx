"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MOODS, heavyLately, monthGrid, moodOf } from "@/lib/moods";
import { today, useStore } from "@/lib/store";

/** Five kinds of weather to choose from, for today. Choosing again changes it. */
export function MoodPicker({ title }: { title: string }) {
  const moods = useStore((s) => s.moods);
  const setMood = useStore((s) => s.setMood);
  const now = moods[today()];
  return (
    <section className="text-center">
      <h3 className="mb-2 font-bold text-ink">{title}</h3>
      <div className="grid grid-cols-5 gap-1.5" role="group" aria-label={title}>
        {MOODS.map((m) => (
          <button
            key={m.id}
            aria-pressed={now === m.id}
            data-mood={m.id}
            onClick={() => setMood(m.id)}
            className={`rounded-2xl border-2 px-0.5 py-2.5 transition ${now === m.id ? "border-accent bg-accent/10" : "border-slate-200 hover:border-slate-300"}`}
          >
            <span className="block text-3xl">{m.emoji}</span>
            <span className="mt-1 block whitespace-nowrap text-xs font-semibold text-slate-700 sm:text-sm">{m.name}</span>
          </button>
        ))}
      </div>
      <p className="mt-2 min-h-6 break-keep text-slate-700" aria-live="polite">
        {moodOf(now)?.line ?? "좋고 나쁜 날씨는 없어요. 느껴지는 대로 골라 보세요."}
      </p>
      {heavyLately(moods, today()) && (
        <p className="mt-2 break-keep rounded-xl bg-slate-100 px-4 py-3 text-left text-sm leading-relaxed text-slate-700">
          힘든 마음은 나누면 가벼워져요. 믿을 만한 어른이나 친구에게 이야기해 보세요. 전화로 이야기할 곳도 늘 열려 있어요: 청소년상담{" "}
          <a href="tel:1388" className="font-bold text-ink underline">
            1388
          </a>
          , 자살예방상담{" "}
          <a href="tel:109" className="font-bold text-ink underline">
            109
          </a>
        </p>
      )}
    </section>
  );
}

/** One month at a time. `mark` draws what goes in a day. */
function MonthCalendar({ mark }: { mark: (day: string) => string | undefined }) {
  const now = today();
  const [ym, setYm] = useState(() => now.split("-").slice(0, 2).map(Number) as [number, number]);
  const [year, month] = ym;
  const move = (by: number) => {
    const d = new Date(year, month - 1 + by, 1);
    setYm([d.getFullYear(), d.getMonth() + 1]);
  };
  const latest = now.startsWith(`${year}-${String(month).padStart(2, "0")}`);
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <button onClick={() => move(-1)} aria-label="이전 달" className="flex h-11 w-11 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100">
          <ChevronLeft size={20} />
        </button>
        <span className="font-bold text-ink">
          {year}년 {month}월
        </span>
        <button onClick={() => move(1)} disabled={latest} aria-label="다음 달" className="flex h-11 w-11 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 disabled:opacity-30">
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {["일", "월", "화", "수", "목", "금", "토"].map((d) => (
          <span key={d} className="text-xs font-semibold text-slate-500">
            {d}
          </span>
        ))}
        {monthGrid(year, month).map((day, i) =>
          day ? (
            <span key={day} className={`flex h-12 flex-col items-center rounded-lg pt-0.5 ${day === now ? "bg-accent/15" : "bg-slate-50"}`}>
              <span className="text-[11px] leading-4 text-slate-500">{Number(day.slice(8))}</span>
              <span className="text-lg leading-6">{mark(day)}</span>
            </span>
          ) : (
            <span key={`blank-${i}`} />
          ),
        )}
      </div>
    </div>
  );
}

export function MoodWeather() {
  const moods = useStore((s) => s.moods);
  return (
    <div className="space-y-5">
      <MoodPicker title="오늘 마음 날씨는 어때요?" />
      <MonthCalendar mark={(d) => moodOf(moods[d])?.emoji} />
      <p className="break-keep text-center text-sm text-slate-600">마음 날씨는 이 기기에만 저장되고 다른 사람은 볼 수 없어요.</p>
    </div>
  );
}

export function MeditationCalendar() {
  const days = useStore((s) => s.meditation.days);
  return <MonthCalendar mark={(d) => (days.includes(d) ? "🪷" : undefined)} />;
}
