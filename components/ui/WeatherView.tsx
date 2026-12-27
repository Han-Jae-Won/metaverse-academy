"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import type { FeedItem } from "@/lib/feeds";
import { speakEn } from "@/lib/speech";
import { dustGrade, weatherTalk } from "@/lib/weatherTalk";
import { English, ListenBar } from "./Listen";

const dayName = (date: string, i: number) => (i === 0 ? "오늘" : i === 1 ? "내일" : new Date(`${date}T00:00:00Z`).toLocaleDateString("ko-KR", { weekday: "long", timeZone: "UTC" }));

/** Pick a city; see the next hours, five days, and how to say it in English. */
export function WeatherView({ items }: { items: FeedItem[] }) {
  const [n, setN] = useState(0);
  const { weather: w, forecast: f } = items[n] ?? items[0];
  if (!w || !f) return null;
  const talk = weatherTalk(w.city, f.en, w.sky, w.temp);
  const dust = f.dust === undefined ? null : dustGrade(f.dust);
  const low = Math.min(...f.days.map((d) => d.min));
  const span = Math.max(1, Math.max(...f.days.map((d) => d.max)) - low);
  return (
    <div className="grid gap-4 md:grid-cols-[17rem_1fr]">
      <div className="grid grid-cols-3 content-start gap-1.5 md:grid-cols-2">
        {items.map((it, i) => (
          <button
            key={it.title}
            onClick={() => setN(i)}
            aria-pressed={i === n}
            className={`min-h-14 rounded-xl border-2 px-2 py-1.5 text-left transition ${i === n ? "border-accent bg-accent/5" : "border-slate-200 hover:border-slate-300"}`}
          >
            <span className="block truncate text-xs font-semibold text-slate-600">{it.title}</span>
            <span className="block font-bold tabular-nums text-ink">{it.badge}</span>
          </button>
        ))}
      </div>
      <section className="min-w-0" aria-live="polite">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <div>
            <h3 className="font-bold text-ink">
              {w.flag} {w.city} <span className="text-sm font-medium text-slate-500">현지 {f.at}</span>
            </h3>
            <p className="text-4xl font-bold tabular-nums tracking-tight text-ink">
              {w.badge} <span className="text-xl font-semibold tracking-normal text-slate-600">{f.word}</span>
            </p>
          </div>
          <dl className="grid grid-cols-[auto_auto] gap-x-3 text-sm text-slate-600 sm:grid-cols-[auto_auto_auto_auto] [&_dd]:font-semibold [&_dd]:text-ink">
            {dust && (
              <>
                <dt>초미세먼지</dt>
                <dd>
                  {dust.face} {dust.word}
                </dd>
              </>
            )}
            <dt>습도</dt>
            <dd>{f.humidity}%</dd>
            <dt>바람</dt>
            <dd>시속 {f.wind}km</dd>
            <dt>해 뜨고 짐</dt>
            <dd>
              {f.sunrise} · {f.sunset}
            </dd>
          </dl>
        </div>
        <button onClick={() => speakEn(talk.en)} className="mt-3 flex min-h-12 w-full items-center gap-2 rounded-2xl bg-slate-100 px-4 py-2.5 text-left hover:bg-slate-200">
          <Volume2 size={20} className="shrink-0 text-accent" aria-label="듣기" />
          <span>
            <span className="block font-bold text-ink">
              <English>{talk.en}</English>
            </span>
            <span className="block text-sm text-slate-600">{talk.ko}</span>
          </span>
        </button>
        <ListenBar text={talk.en} className="mt-2" />
        <h4 className="mb-1 mt-4 text-sm font-bold text-ink">앞으로 하루</h4>
        <ul className="grid grid-cols-8 text-center text-sm max-sm:grid-cols-4 max-sm:gap-y-2">
          {f.hours.map((h) => (
            <li key={h.at}>
              <span className="block text-xs text-slate-500">{Number(h.at.slice(0, 2))}시</span>
              <span className="block text-xl leading-7">{h.icon}</span>
              <span className="block font-semibold tabular-nums text-ink">{h.temp}°</span>
            </li>
          ))}
        </ul>
        <h4 className="mb-1 mt-4 text-sm font-bold text-ink">5일 예보</h4>
        <ul className="divide-y divide-slate-100">
          {f.days.map((d, i) => (
            <li key={d.date} className="flex min-h-10 items-center gap-2 text-sm">
              <span className="w-14 shrink-0 font-semibold text-ink">{dayName(d.date, i)}</span>
              <span className="w-7 shrink-0 text-lg" title={d.word}>
                {d.icon}
              </span>
              <span className="w-16 shrink-0 text-xs text-slate-600">{d.rain >= 20 ? `비·눈 ${d.rain}%` : ""}</span>
              <span className="w-9 shrink-0 text-right tabular-nums text-slate-600">{d.min}°</span>
              <span aria-hidden className="relative h-1.5 min-w-8 flex-1 rounded-full bg-slate-100">
                <span className="absolute inset-y-0 rounded-full bg-accent" style={{ left: `${((d.min - low) / span) * 100}%`, right: `${100 - ((d.max - low) / span) * 100}%`, minWidth: 6 }} />
              </span>
              <span className="w-9 shrink-0 text-right font-semibold tabular-nums text-ink">{d.max}°</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
