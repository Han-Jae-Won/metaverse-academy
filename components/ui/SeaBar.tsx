"use client";

import { useEffect, useRef } from "react";
import { ArrowUp, Volume2 } from "lucide-react";
import { backToJetty } from "@/components/scene/Boat";
import { BOTTLE_COUNT, bottlesOf } from "@/lib/sea";
import { boat, bottlesGotToday, useSea } from "@/lib/seaPlay";
import { speakEn } from "@/lib/speech";
import { today, useStore } from "@/lib/store";
import { English, ListenBar } from "./Listen";

/** While sailing: how many bottles are found, which way the next one is, and the way back. */
export function SeaBar() {
  const sailing = useSea((s) => s.sailing);
  const panel = useStore((s) => s.panel);
  return sailing && !panel ? <Bar /> : null;
}

function Bar() {
  const got = useSea(bottlesGotToday);
  const letter = useSea((s) => s.letter);
  const arrow = useRef<HTMLSpanElement>(null);
  const far = useRef<HTMLSpanElement>(null);
  const left = BOTTLE_COUNT - got.length;

  useEffect(() => {
    const spots = bottlesOf(today()).filter((_, i) => !got.includes(i));
    if (!spots.length) return;
    let raf = 0;
    const tick = () => {
      const to = spots.map((b) => [b.at[0] - boat.x, b.at[1] - boat.z]).reduce((a, b) => (Math.hypot(...b) < Math.hypot(...a) ? b : a));
      // clockwise from straight ahead
      if (arrow.current) arrow.current.style.transform = `rotate(${boat.yaw - Math.atan2(to[0], to[1])}rad)`;
      if (far.current) far.current.textContent = `${Math.round(Math.hypot(...to) / 5) * 5}m`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [got]);

  return (
    <div className="pointer-events-none fixed left-1/2 top-[7.75rem] z-20 flex w-max max-w-[calc(100vw-1rem)] -translate-x-1/2 flex-col items-center gap-2 sm:top-20 short:top-16">
      <div className="glass-dark pointer-events-auto flex items-center gap-3 whitespace-nowrap rounded-full py-1.5 pl-4 pr-1.5 text-sm font-semibold">
        <span aria-label={`오늘 찾은 유리병 ${got.length}개`}>
          🍾 {got.length}/{BOTTLE_COUNT}
        </span>
        {left > 0 ? (
          <span className="flex items-center gap-1.5 tabular-nums">
            <span ref={arrow} className="inline-flex" aria-hidden>
              <ArrowUp size={20} strokeWidth={3} className="text-amber-300" />
            </span>
            <span ref={far} className="min-w-11" />
          </span>
        ) : (
          <span>모두 찾았어요</span>
        )}
        <button onClick={() => backToJetty()} className="min-h-10 rounded-full bg-white/20 px-3.5 text-[13px] hover:bg-white/30">
          부두로
        </button>
      </div>
      {letter && (
        <div className="glass rise pointer-events-auto max-w-sm whitespace-normal rounded-2xl !bg-white/95 px-4 py-2.5">
        <button onClick={() => speakEn(letter.en)} className="flex w-full items-center gap-3 text-left">
          <Volume2 size={20} className="shrink-0 text-accent" aria-label="발음 듣기" />
          <span className="text-sm break-keep">
            <b className="block text-base text-ink">
              <English>{letter.en}</English>
            </b>
            <span className="text-slate-600">{letter.ko}</span>
          </span>
        </button>
        <ListenBar text={letter.en} className="mt-2" />
        </div>
      )}
    </div>
  );
}
