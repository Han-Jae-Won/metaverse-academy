"use client";

import { useCallback, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { PAID_RIDES, paidRidesToday, pressSurf, surf, useSea } from "@/lib/seaPlay";
import { CATCH, HEARTS, POINTS, RIDE_SECONDS, STAR_LINES, SWELL } from "@/lib/surf";
import { useStore } from "@/lib/store";

/** Surfing. The wave stays in view, so this is a strip at the bottom; pressing anywhere on the water works like the button. */
export function SurfPanel() {
  const phase = useSea((s) => s.phase);
  const paid = useSea(paidRidesToday);
  const best = useSea((s) => s.bestSurf);
  const setPanel = useStore((s) => s.setPanel);
  const down = useRef(false);

  const press = useCallback(() => {
    if (down.current) return;
    down.current = true;
    pressSurf();
  }, []);
  useEffect(() => {
    const isKey = (e: KeyboardEvent) => e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Enter";
    const onDown = (e: KeyboardEvent) => {
      if (!isKey(e)) return;
      // Tabbed to another button: let that button have the key.
      const el = document.activeElement;
      if (el instanceof HTMLButtonElement && !el.dataset.surf) return;
      e.preventDefault();
      if (!e.repeat) press();
    };
    const up = () => {
      down.current = false;
      surf.hold = false;
    };
    const onUp = (e: KeyboardEvent) => isKey(e) && up();
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("blur", up);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("blur", up);
    };
  }, [press]);

  const playing = phase === "paddle" || phase === "ride";
  return (
    <>
      {playing && <div className="fixed inset-0 z-10 touch-none" onPointerDown={press} onContextMenu={(e) => e.preventDefault()} />}
      {phase === "ride" && <RideBar />}
      <div className="fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md sm:bottom-5 short:bottom-2 short:left-auto short:right-2 short:mx-0 short:max-h-[calc(100dvh-1rem)] short:w-[19rem] short:overflow-y-auto short:rounded-3xl">
        <div className="glass rise rounded-3xl !bg-white/95 p-4">
          {phase !== "ride" && (
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-sm font-semibold break-keep text-slate-600">
                {paid < PAID_RIDES ? `오늘 코인 받는 서핑 ${PAID_RIDES - paid}번 남음` : "오늘 코인은 다 받았어요. 기록은 계속 남아요"}
                {best > 0 && phase === "ready" && ` · 최고 ${best}점`}
              </span>
              <button onClick={() => setPanel(null)} className="hud-btn -mr-1 shrink-0" aria-label="서핑 그만하기">
                <X />
              </button>
            </div>
          )}
          {phase === "ready" && <HowTo />}
          {phase === "paddle" && <Catch />}
          {phase === "done" && <Done />}
          <SurfButton press={press} />
        </div>
      </div>
    </>
  );
}

function SurfButton({ press }: { press: () => void }) {
  const phase = useSea((s) => s.phase);
  const button = useRef<HTMLButtonElement>(null);
  // the button turns red at the moment to stand up; by styles, not by React, every frame
  useEffect(() => {
    if (phase !== "paddle") return;
    let raf = 0;
    const tick = () => {
      const now = surf.swell > SWELL - CATCH;
      const b = button.current;
      if (b && b.dataset.now !== String(now)) {
        b.dataset.now = String(now);
        b.firstElementChild!.textContent = now ? "지금 눌러요!" : "파도를 기다려요";
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);
  const label = { ready: "파도 타러 가기", paddle: "파도를 기다려요", ride: "꾹 누르면 위로, 떼면 아래로", done: "한 번 더" }[phase];
  return (
    <button
      key={phase}
      ref={button}
      data-surf="1"
      onPointerDown={press}
      onContextMenu={(e) => e.preventDefault()}
      className={`flex min-h-14 w-full touch-none select-none items-center justify-center gap-2 rounded-2xl text-[17px] font-bold transition active:scale-[0.98] data-[now=true]:animate-pulse data-[now=true]:bg-rose-600 data-[now=true]:text-white ${
        phase === "paddle" ? "bg-slate-200 text-slate-600" : "bg-accent text-white hover:brightness-110"
      } ${phase === "ride" ? "" : "mt-3"}`}
    >
      <span>{label}</span>
      <kbd className="hidden rounded-md bg-black/15 px-2 py-0.5 text-xs font-semibold sm:inline short:hidden">Space</kbd>
    </button>
  );
}

function HowTo() {
  const steps = [
    ["파도 잡기", "파도가 뒤에서 와요. 버튼이 빨개지면 눌러서 일어서요."],
    ["파도 타기", "꾹 누르면 위로, 떼면 아래로 가요. 별은 줍고 빨간 부표는 피해요."],
    ["점프", "아래에서 꾹 눌러 끝까지 올라가면 뛰어올라요. 큰 별은 하늘에 있어요."],
  ];
  return (
    <ol className="space-y-2 short:space-y-1">
      {steps.map(([t, d], i) => (
        <li key={t} className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">{i + 1}</span>
          <span className="text-sm break-keep text-slate-600">
            <b className="block text-base text-ink">{t}</b>
            {d}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** The wave coming in: stand up when it reaches the mark. */
function Catch() {
  const note = useSea((s) => s.note);
  const dot = useRef<HTMLDivElement>(null);
  const total = SWELL + CATCH;
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (dot.current) dot.current.style.left = `${(surf.swell / total) * 100}%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [total]);
  return (
    <div>
      <div aria-live="polite" className={`min-h-6 text-sm font-semibold break-keep ${note ? "text-rose-700" : "text-slate-600"}`}>
        {note === "early" ? "아직이에요! 파도가 초록 칸에 올 때 눌러요." : note === "late" ? "파도가 지나갔어요. 다음 파도가 바로 와요." : "파도가 초록 칸에 들어오면 눌러요."}
      </div>
      <div className="relative mt-2 h-9 overflow-hidden rounded-xl bg-[#d5e8ec]">
        <div className="absolute inset-y-0 right-0 bg-[#34a26f]" style={{ width: `${((CATCH * 2) / total) * 100}%` }} />
        <div ref={dot} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl leading-none">
          🌊
        </div>
      </div>
    </div>
  );
}

/** Score, hearts and time at the top while riding. */
function RideBar() {
  const score = useRef<HTMLSpanElement>(null);
  const hearts = useRef<HTMLSpanElement>(null);
  const time = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    let shown = 0;
    let left = HEARTS;
    let jumps = 0;
    const flash = (text: string, color: string) => {
      const el = pop.current;
      if (!el) return;
      el.textContent = text;
      el.style.color = color;
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([{ opacity: 0, transform: "translateY(12px) scale(.8)" }, { opacity: 1, transform: "none", offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: "translateY(-14px)" }], 900);
    };
    const tick = () => {
      const r = surf.ride;
      if (r.score !== shown) {
        if (r.airs > jumps) flash(`점프! +${POINTS.air}`, "#ffffff");
        else if (r.score - shown >= POINTS.big) flash(`큰 별! +${POINTS.big}`, "#ffe27a");
        shown = r.score;
        jumps = r.airs;
      }
      if (r.hearts < left) flash("앗, 부표!", "#ffd0c8");
      left = r.hearts;
      if (score.current) score.current.textContent = String(r.score);
      if (hearts.current) hearts.current.textContent = "❤️".repeat(Math.max(0, r.hearts)) + "🤍".repeat(HEARTS - Math.max(0, r.hearts));
      if (time.current) time.current.style.width = `${Math.max(0, 1 - r.t / RIDE_SECONDS) * 100}%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <>
      <div className="glass-dark pointer-events-none fixed left-1/2 top-[4.5rem] z-30 w-[min(20rem,calc(100vw-1.5rem))] -translate-x-1/2 rounded-2xl px-4 py-2.5 sm:left-auto sm:right-4 sm:top-20 sm:translate-x-0 short:right-auto short:left-2 short:top-16 short:w-60 short:translate-x-0">
        <div className="flex items-center justify-between font-bold">
          <span>
            <span ref={score} className="text-xl tabular-nums">
              0
            </span>
            점
          </span>
          <span ref={hearts} className="text-base tracking-wide" aria-label="남은 기회" />
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/20">
          <div ref={time} className="h-full rounded-full bg-amber-400" />
        </div>
      </div>
      <div ref={pop} className="pointer-events-none fixed inset-x-0 top-[24%] z-30 text-center text-3xl font-extrabold opacity-0 [text-shadow:0_2px_10px_rgb(0_0_0/0.45)]" aria-hidden />
    </>
  );
}

function Done() {
  const result = useSea((s) => s.result);
  if (!result) return null;
  const next = STAR_LINES[result.stars];
  return (
    <div className="rise" aria-live="polite">
      <div className="flex items-baseline justify-between gap-3">
        <div className="text-2xl font-extrabold text-ink">
          {result.fell ? "풍덩!" : "끝까지 탔어요!"} <span className="text-base font-semibold text-slate-600 tabular-nums">{result.score}점</span>
        </div>
        {result.coins > 0 && <div className="font-bold text-amber-800">코인 +{result.coins}</div>}
      </div>
      <div className="mt-1 flex items-center gap-3">
        <span className="text-2xl leading-none" aria-label={`별 ${result.stars}개`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={i < result.stars ? "" : "opacity-25 grayscale"}>
              ⭐
            </span>
          ))}
        </span>
        <span className="text-sm font-semibold break-keep text-slate-600">
          {result.best ? "내 최고 기록이에요 🏆" : next ? `별 ${result.stars + 1}개까지 ${next - result.score}점` : "별을 모두 땄어요"}
        </span>
      </div>
    </div>
  );
}
