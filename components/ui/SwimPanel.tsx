"use client";

import { useCallback, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { PAID_SWIMS, paidSwimsToday, pressSwim, swimmer, useSea } from "@/lib/seaPlay";
import { useStore } from "@/lib/store";
import { COURSE_LEN, GATE_COUNT, POINTS, SWEET_FROM, SWEET_TO, SWIM_STAR_LINES } from "@/lib/swim";

/** Open-water buoy swim race HUD: rhythm stroke bar + left/right steering through 6 buoy gates. */
export function SwimPanel() {
  const phase = useSea((s) => s.swimPhase);
  const paid = useSea(paidSwimsToday);
  const best = useSea((s) => s.bestSwim);
  const setPanel = useStore((s) => s.setPanel);
  const keys = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const touchSteer = useRef(0);

  const syncSteer = useCallback(() => {
    if (touchSteer.current !== 0) {
      swimmer.steer = touchSteer.current;
      return;
    }
    swimmer.steer = (keys.current.right ? 1 : 0) - (keys.current.left ? 1 : 0);
  }, []);

  const stroke = useCallback(() => {
    pressSwim();
  }, []);

  useEffect(() => {
    const isStroke = (e: KeyboardEvent) => e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Enter";
    const onDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPanel(null);
        return;
      }
      if (e.code === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        keys.current.left = true;
        syncSteer();
        return;
      }
      if (e.code === "ArrowRight" || e.code === "KeyD") {
        e.preventDefault();
        keys.current.right = true;
        syncSteer();
        return;
      }
      if (!isStroke(e)) return;
      const el = document.activeElement;
      if (el instanceof HTMLButtonElement && !el.dataset.swim) return;
      e.preventDefault();
      if (!e.repeat) stroke();
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") {
        keys.current.left = false;
        syncSteer();
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        keys.current.right = false;
        syncSteer();
      }
    };
    const clear = () => {
      keys.current = { left: false, right: false };
      touchSteer.current = 0;
      swimmer.steer = 0;
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", clear);
      clear();
    };
  }, [setPanel, stroke, syncSteer]);

  return (
    <>
      {phase === "race" && <RaceTopBar />}
      <div className="fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md sm:bottom-5 short:bottom-2 short:left-auto short:right-2 short:mx-0 short:max-h-[calc(100dvh-1rem)] short:w-[20rem] short:overflow-y-auto short:rounded-3xl">
        <div className="glass rise rounded-3xl !bg-white/95 p-4">
          {phase !== "race" && (
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-sm font-semibold break-keep text-slate-600">
                {paid < PAID_SWIMS ? `오늘 코인 받는 수영 ${PAID_SWIMS - paid}번 남음` : "오늘 코인은 다 받았어요. 기록은 계속 남아요"}
                {best > 0 && phase === "ready" && ` · 최고 ${best}점`}
              </span>
              <button onClick={() => setPanel(null)} className="hud-btn -mr-1 shrink-0" aria-label="바다 수영 그만하기">
                <X />
              </button>
            </div>
          )}

          {phase === "ready" && <SwimHowTo />}
          {phase === "race" && (
            <RhythmControls
              stroke={stroke}
              setTouchSteer={(dir) => {
                touchSteer.current = dir;
                syncSteer();
              }}
              onStop={() => setPanel(null)}
            />
          )}
          {phase === "done" && <SwimDone />}

          {phase !== "race" && (
            <button
              type="button"
              data-swim="1"
              onClick={stroke}
              className="mt-3 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-accent text-[17px] font-bold text-white transition hover:brightness-110 active:scale-[0.98]"
            >
              <span>{phase === "ready" ? "🏊 바다 수영 출발" : "한 번 더 헤엄치기"}</span>
              <kbd className="hidden rounded-md bg-black/15 px-2 py-0.5 text-xs font-semibold sm:inline short:hidden">Space</kbd>
            </button>
          )}
        </div>
      </div>
    </>
  );
}

function SwimHowTo() {
  const steps = [
    ["리듬 스트로크", "물살 표시가 초록 칸에 들어올 때 버튼을 누르면 힘차게 나아가요."],
    ["부표 관문 6개", "좌우 방향키(또는 ◀ ▶ 버튼)로 두 부표 사이를 정확히 통과해요."],
    ["황금 물살 & 해파리", "노란 물살 고리는 속도를 높여 주고, 분홍 해파리는 살짝 느려져요."],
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

function RhythmControls({
  stroke,
  setTouchSteer,
  onStop,
}: {
  stroke: () => void;
  setTouchSteer: (dir: number) => void;
  onStop: () => void;
}) {
  const dot = useRef<HTMLDivElement>(null);
  const strokeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const c = Math.min(1, swimmer.race.cycle);
      if (dot.current) dot.current.style.left = `${c * 100}%`;
      const sweet = swimmer.race.cycle >= SWEET_FROM && swimmer.race.cycle <= SWEET_TO;
      if (strokeBtn.current && strokeBtn.current.dataset.sweet !== String(sweet)) {
        strokeBtn.current.dataset.sweet = String(sweet);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-600">
        <span>초록 칸에서 누르면 강한 스트로크!</span>
        <button onClick={onStop} className="rounded-full px-2 py-0.5 text-slate-500 hover:bg-slate-100" aria-label="수영 그만하기">
          그만하기
        </button>
      </div>
      <div className="relative h-8 overflow-hidden rounded-xl bg-sky-100">
        <div
          className="absolute inset-y-0 bg-emerald-500/85"
          style={{ left: `${SWEET_FROM * 100}%`, width: `${(SWEET_TO - SWEET_FROM) * 100}%` }}
        />
        <div ref={dot} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 text-xl leading-none">
          🏊
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-[3.5rem_1fr_3.5rem] gap-2">
        <button
          type="button"
          onPointerDown={() => setTouchSteer(-1)}
          onPointerUp={() => setTouchSteer(0)}
          onPointerCancel={() => setTouchSteer(0)}
          onPointerLeave={() => setTouchSteer(0)}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="왼쪽으로 헤엄치기"
          className="flex min-h-14 touch-none select-none items-center justify-center rounded-2xl bg-slate-200 text-slate-800 active:bg-slate-300"
        >
          <ChevronLeft size={24} />
        </button>
        <button
          ref={strokeBtn}
          type="button"
          data-swim="1"
          onPointerDown={stroke}
          onContextMenu={(e) => e.preventDefault()}
          className="flex min-h-14 touch-none select-none items-center justify-center gap-1.5 rounded-2xl bg-accent text-base font-extrabold text-white transition active:scale-[0.98] data-[sweet=true]:bg-emerald-600"
        >
          <span>🌊 스트로크!</span>
          <kbd className="hidden rounded-md bg-black/15 px-2 py-0.5 text-xs font-semibold sm:inline short:hidden">Space</kbd>
        </button>
        <button
          type="button"
          onPointerDown={() => setTouchSteer(1)}
          onPointerUp={() => setTouchSteer(0)}
          onPointerCancel={() => setTouchSteer(0)}
          onPointerLeave={() => setTouchSteer(0)}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="오른쪽으로 헤엄치기"
          className="flex min-h-14 touch-none select-none items-center justify-center rounded-2xl bg-slate-200 text-slate-800 active:bg-slate-300"
        >
          <ChevronRight size={24} />
        </button>
      </div>
    </div>
  );
}

function RaceTopBar() {
  const score = useRef<HTMLSpanElement>(null);
  const gates = useRef<HTMLSpanElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const dist = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let lastGates = 0;
    let lastPerfects = 0;
    let wasSlow = false;
    const flash = (text: string, color: string) => {
      const el = pop.current;
      if (!el) return;
      el.textContent = text;
      el.style.color = color;
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(
        [
          { opacity: 0, transform: "translateY(10px) scale(.85)" },
          { opacity: 1, transform: "none", offset: 0.2 },
          { opacity: 1, offset: 0.7 },
          { opacity: 0, transform: "translateY(-12px)" },
        ],
        800,
      );
    };
    const tick = () => {
      const r = swimmer.race;
      if (r.gatesPassed > lastGates) {
        flash(`부표 통과! +${POINTS.gate}`, "#6ee7b7");
        lastGates = r.gatesPassed;
      } else if (r.perfects > lastPerfects) {
        flash(`강한 스트로크! +${POINTS.perfect}`, "#fde047");
        lastPerfects = r.perfects;
      }
      if (r.slow > 1.1 && !wasSlow) flash("앗, 해파리!", "#fbcfe8");
      wasSlow = r.slow > 0.2;

      if (score.current) score.current.textContent = String(r.score);
      if (gates.current) gates.current.textContent = `🚩 ${r.gatesPassed}/${GATE_COUNT}`;
      if (clock.current) clock.current.textContent = `${r.t.toFixed(1)}초`;
      if (dist.current) dist.current.style.width = `${Math.min(100, (r.z / COURSE_LEN) * 100)}%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <div className="glass-dark pointer-events-none fixed left-1/2 top-[4.5rem] z-30 w-[min(21rem,calc(100vw-1.5rem))] -translate-x-1/2 rounded-2xl px-4 py-2.5 sm:left-auto sm:right-4 sm:top-20 sm:translate-x-0 short:left-2 short:right-auto short:top-16 short:w-64 short:translate-x-0">
        <div className="flex items-center justify-between text-sm font-bold">
          <span>
            <span ref={score} className="text-xl tabular-nums">
              0
            </span>
            점
          </span>
          <span ref={gates} className="tabular-nums" />
          <span ref={clock} className="tabular-nums text-sky-200" />
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/20">
          <div ref={dist} className="h-full rounded-full bg-cyan-300" style={{ width: "0%" }} />
        </div>
      </div>
      <div
        ref={pop}
        className="pointer-events-none fixed inset-x-0 top-[23%] z-30 text-center text-2xl font-extrabold opacity-0 [text-shadow:0_2px_10px_rgb(0_0_0/0.45)] sm:text-3xl"
        aria-hidden
      />
    </>
  );
}

function SwimDone() {
  const result = useSea((s) => s.swimResult);
  if (!result) return null;
  const next = SWIM_STAR_LINES[result.stars];
  return (
    <div className="rise" aria-live="polite">
      <div className="flex items-baseline justify-between gap-3">
        <div className="text-2xl font-extrabold text-ink">
          {result.finished ? "결승선 통과!" : "끝까지 힘냈어요!"}{" "}
          <span className="text-base font-semibold tabular-nums text-slate-600">{result.score}점</span>
        </div>
        {result.coins > 0 && <div className="font-bold text-amber-800">코인 +{result.coins}</div>}
      </div>
      <div className="mt-1 text-xs font-semibold text-slate-500">
        기록 {result.time}초 · 부표 관문 {result.gatesPassed}/{GATE_COUNT}개 통과
      </div>
      <div className="mt-1.5 flex items-center gap-3">
        <span className="text-2xl leading-none" aria-label={`별 ${result.stars}개`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={i < result.stars ? "" : "opacity-25 grayscale"}>
              ⭐
            </span>
          ))}
        </span>
        <span className="text-sm font-semibold break-keep text-slate-600">
          {result.best ? "내 최고 기록이에요 🏆" : next ? `별 ${result.stars + 1}개까지 ${next - result.score}점` : "별을 모두 땄어요!"}
        </span>
      </div>
    </div>
  );
}
