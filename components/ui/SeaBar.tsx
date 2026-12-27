"use client";

import { useEffect, useRef } from "react";
import { ArrowUp, Volume2 } from "lucide-react";
import { backToJetty } from "@/components/scene/Boat";
import { BOTTLE_COUNT, DEBRIS_COUNT, WHALE_COUNT, bottlesOf, debrisOf, whalesOf } from "@/lib/sea";
import { boat, bottlesGotToday, debrisGotToday, useSea, whalesGotToday, type SeaFocus } from "@/lib/seaPlay";
import { speakEn } from "@/lib/speech";
import { today, useStore } from "@/lib/store";
import type { Vec2 } from "@/lib/world/map";
import { English, ListenBar } from "./Listen";

/** While sailing: tracks message bottles, whale watching, and ocean cleanup, with a filterable compass arrow. */
export function SeaBar() {
  const sailing = useSea((s) => s.sailing);
  const panel = useStore((s) => s.panel);
  return sailing && !panel ? <Bar /> : null;
}

function Bar() {
  const bottles = useSea(bottlesGotToday);
  const whales = useSea(whalesGotToday);
  const debris = useSea(debrisGotToday);
  const focus = useSea((s) => s.seaFocus);
  const seaCard = useSea((s) => s.seaCard);
  const arrow = useRef<HTMLSpanElement>(null);
  const far = useRef<HTMLSpanElement>(null);
  const icon = useRef<HTMLSpanElement>(null);

  const toggleFocus = (f: Exclude<SeaFocus, "all">) => {
    useSea.setState({ seaFocus: focus === f ? "all" : f });
  };

  useEffect(() => {
    const d = today();
    const targets: { at: Vec2; emoji: string }[] = [];
    if (focus === "all" || focus === "bottle") {
      bottlesOf(d).forEach((b, i) => {
        if (!bottles.includes(i)) targets.push({ at: b.at, emoji: "🍾" });
      });
    }
    if (focus === "all" || focus === "whale") {
      whalesOf(d).forEach((w, i) => {
        if (!whales.includes(i)) targets.push({ at: w.at, emoji: w.species.emoji });
      });
    }
    if (focus === "all" || focus === "debris") {
      debrisOf(d).forEach((c, i) => {
        if (!debris.includes(i)) targets.push({ at: c.at, emoji: "♻️" });
      });
    }
    if (!targets.length) return;
    let raf = 0;
    const tick = () => {
      let best = targets[0];
      let bestD = Infinity;
      for (const t of targets) {
        const dist = Math.hypot(t.at[0] - boat.x, t.at[1] - boat.z);
        if (dist < bestD) {
          bestD = dist;
          best = t;
        }
      }
      const dx = best.at[0] - boat.x;
      const dz = best.at[1] - boat.z;
      if (arrow.current) arrow.current.style.transform = `rotate(${boat.yaw - Math.atan2(dx, dz)}rad)`;
      if (far.current) far.current.textContent = `${Math.round(bestD / 5) * 5}m`;
      if (icon.current) icon.current.textContent = best.emoji;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [bottles, whales, debris, focus]);

  const anyLeft =
    ((focus === "all" || focus === "bottle") && bottles.length < BOTTLE_COUNT) ||
    ((focus === "all" || focus === "whale") && whales.length < WHALE_COUNT) ||
    ((focus === "all" || focus === "debris") && debris.length < DEBRIS_COUNT);

  const pill = (active: boolean) =>
    `min-h-9 rounded-full px-2.5 text-xs sm:text-[13px] transition ${active ? "bg-amber-300 text-amber-950 font-extrabold" : "bg-white/15 hover:bg-white/25"}`;

  return (
    <div className="pointer-events-none fixed left-1/2 top-[7.75rem] z-20 flex w-max max-w-[calc(100vw-1rem)] -translate-x-1/2 flex-col items-center gap-2 sm:top-20 short:top-16">
      <div className="glass-dark pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-full py-1.5 pl-2.5 pr-1.5 text-sm font-semibold">
        <button
          type="button"
          onClick={() => toggleFocus("bottle")}
          className={pill(focus === "bottle")}
          aria-label={`오늘 찾은 유리병 ${bottles.length}개`}
          title="유리병 편지 방향 보기"
        >
          🍾 {bottles.length}/{BOTTLE_COUNT}
        </button>
        <button
          type="button"
          onClick={() => toggleFocus("whale")}
          className={pill(focus === "whale")}
          aria-label={`오늘 관찰한 고래와 돌고래 ${whales.length}곳`}
          title="고래·돌고래 관찰 지점 방향 보기"
        >
          🐋 {whales.length}/{WHALE_COUNT}
        </button>
        <button
          type="button"
          onClick={() => toggleFocus("debris")}
          className={pill(focus === "debris")}
          aria-label={`오늘 건진 바다 표류물 ${debris.length}개`}
          title="바다 정화 표류물 방향 보기"
        >
          ♻️ {debris.length}/{DEBRIS_COUNT}
        </button>

        {anyLeft ? (
          <span className="flex items-center gap-1 px-1.5 tabular-nums">
            <span ref={icon} className="text-xs" aria-hidden />
            <span ref={arrow} className="inline-flex" aria-hidden>
              <ArrowUp size={18} strokeWidth={3} className="text-amber-300" />
            </span>
            <span ref={far} className="min-w-10 text-xs sm:text-sm" />
          </span>
        ) : (
          <span className="px-2 text-xs text-emerald-200">모두 완료!</span>
        )}

        <button onClick={() => backToJetty()} className="min-h-10 rounded-full bg-white/20 px-3.5 text-[13px] hover:bg-white/30">
          부두로
        </button>
      </div>

      {seaCard && (
        <div className="glass rise pointer-events-auto max-w-sm whitespace-normal rounded-2xl !bg-white/95 px-4 py-2.5 shadow-xl">
          <div className="mb-1 text-xs font-extrabold text-accent">{seaCard.badge}</div>
          <button onClick={() => speakEn(seaCard.en)} className="flex w-full items-center gap-3 text-left">
            <Volume2 size={20} className="shrink-0 text-accent" aria-label="발음 듣기" />
            <span className="text-sm break-keep">
              <b className="block text-base text-ink">
                <English>{seaCard.en}</English>
              </b>
              <span className="text-slate-600">{seaCard.ko}</span>
            </span>
          </button>
          {seaCard.sub && <p className="mt-1.5 text-xs break-keep text-slate-500">💡 {seaCard.sub}</p>}
          <ListenBar text={seaCard.en} className="mt-2" />
        </div>
      )}
    </div>
  );
}
