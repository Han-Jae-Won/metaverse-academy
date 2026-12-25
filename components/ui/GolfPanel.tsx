"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { HOLES, OB_PENALTY, TOTAL_PAR, WATER_PENALTY, holeLength, metres, scoreName, versusPar } from "@/lib/golf";
import { cardTotal, golf, nextHole, pressClub, releaseClub, useLeisure, type GolfPhase } from "@/lib/leisure";
import { useStore } from "@/lib/store";

/** Park golf. The course stays in view, so this is a strip at the bottom; dragging anywhere above it turns your aim. */
export function GolfPanel() {
  const phase = useLeisure((s) => s.phase);
  const hole = useLeisure((s) => s.hole);
  const strokes = useLeisure((s) => s.strokes);
  const knows = useLeisure((s) => s.knowsGolf);
  const setPanel = useStore((s) => s.setPanel);
  const turning = useRef(0);
  const h = HOLES[hole];

  const turn = useCallback((by: number) => {
    if (useLeisure.getState().phase === "aim") golf.yaw += by;
  }, []);

  // holding ◀ ▶ or the arrow keys turns smoothly, faster the longer you hold
  useEffect(() => {
    let raf = 0;
    let before = performance.now();
    let held = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - before) / 1000);
      before = now;
      held = turning.current ? held + dt : 0;
      if (turning.current) turn(-turning.current * dt * Math.min(1.4, 0.12 + held * 0.7));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [turn]);

  const next = useCallback(() => {
    const s = useLeisure.getState();
    s.startHole(nextHole((s.hole + 1) % HOLES.length));
  }, []);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") turning.current = -1;
      else if (e.code === "ArrowRight" || e.code === "KeyD") turning.current = 1;
      else if (e.code === "Space" || e.code === "Enter") {
        // Tabbed to another button: let that button have the key.
        const el = document.activeElement;
        if (el instanceof HTMLButtonElement && !el.dataset.golf) return;
        if (e.repeat) return e.preventDefault();
        if (!useLeisure.getState().knowsGolf) useLeisure.setState({ knowsGolf: true });
        else if (useLeisure.getState().phase === "done") next();
        else pressClub();
      } else return;
      e.preventDefault();
    };
    const stop = () => {
      turning.current = 0;
      releaseClub();
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", stop);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", stop);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      window.removeEventListener("blur", stop);
    };
  }, [next]);

  const drag = useRef<number | null>(null);
  const label: Record<GolfPhase, string> = { aim: "꾹 눌러 힘 모으기", charge: "노란 깃발에서 손 떼기", roll: "공이 굴러가요", walk: "공으로 가는 중", done: "다음 홀" };
  const ready = phase === "aim" || phase === "charge";

  return (
    <>
      <div
        className="fixed inset-0 z-10 cursor-ew-resize touch-none"
        onPointerDown={(e) => {
          drag.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current === null) return;
          turn(-(e.clientX - drag.current) * 0.0035);
          drag.current = e.clientX;
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      />
      <div className="fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md sm:bottom-5 short:bottom-2 short:left-auto short:right-2 short:mx-0 short:max-h-[calc(100dvh-1rem)] short:w-[25rem] short:overflow-y-auto short:rounded-3xl">
        <div className="glass rise rounded-3xl !bg-white/95 p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-base font-bold text-ink">
              {hole + 1}번 홀{" "}
              <span className="text-sm font-semibold text-slate-600">
                파 {h.par} · {metres(holeLength(h))}m{phase !== "done" && strokes > 0 && ` · ${strokes}타 쳤어요`}
              </span>
            </span>
            <button onClick={() => setPanel(null)} className="hud-btn -mr-1 shrink-0" aria-label="골프 그만하기">
              <X />
            </button>
          </div>

          {!knows ? (
            <HowTo />
          ) : phase === "done" ? (
            <Done onNext={next} />
          ) : (
            <>
              <Hint />
              <Gauge />
              <div className="mt-3 flex gap-2">
                <TurnButton dir={-1} turning={turning} disabled={phase !== "aim"} />
                <button
                  data-golf="1"
                  onPointerDown={pressClub}
                  onContextMenu={(e) => e.preventDefault()}
                  disabled={!ready}
                  className={`flex min-h-14 flex-1 touch-none select-none items-center justify-center gap-2 whitespace-nowrap rounded-2xl text-[17px] font-bold transition ${
                    phase === "charge" ? "scale-[0.98] bg-amber-400 text-amber-950" : ready ? "bg-accent text-white hover:brightness-110" : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {label[phase]}
                  {phase === "aim" && <kbd className="hidden rounded-md bg-black/15 px-2 py-0.5 text-xs font-semibold sm:inline">Space</kbd>}
                </button>
                <TurnButton dir={1} turning={turning} disabled={phase !== "aim"} />
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function TurnButton({ dir, turning, disabled }: { dir: -1 | 1; turning: { current: number }; disabled: boolean }) {
  const Icon = dir < 0 ? ChevronLeft : ChevronRight;
  return (
    <button
      onPointerDown={() => (turning.current = dir)}
      onContextMenu={(e) => e.preventDefault()}
      disabled={disabled}
      className="flex min-h-14 w-14 shrink-0 touch-none select-none items-center justify-center rounded-2xl bg-ink/8 text-ink hover:bg-ink/15 disabled:opacity-40"
      aria-label={dir < 0 ? "왼쪽으로 겨누기" : "오른쪽으로 겨누기"}
    >
      <Icon size={26} />
    </button>
  );
}

/** Shown once, before the very first shot. */
function HowTo() {
  const steps = [
    ["방향 잡기", "화면을 좌우로 밀거나 화살표를 눌러 점선을 깃발 쪽으로 돌려요."],
    ["힘 모으기", "버튼을 꾹 누르면 힘 막대가 차올랐다 내려가요."],
    ["치기", "막대가 노란 깃발에 왔을 때 손을 떼면 공이 굴러가요."],
  ];
  return (
    <div>
      <ol className="space-y-2">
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
      <p className="short:hidden mt-3 text-sm break-keep text-slate-600">
        적은 횟수로 구멍에 넣을수록 좋아요. 흰 말뚝 밖으로 나가면 {OB_PENALTY}타, 연못에 빠지면 {WATER_PENALTY}타가 더해져요.
      </p>
      <button onClick={() => useLeisure.setState({ knowsGolf: true })} className="mt-3 min-h-14 w-full rounded-2xl bg-accent text-lg font-bold text-white hover:brightness-110">
        시작하기
      </button>
    </div>
  );
}

function Hint() {
  const note = useLeisure((s) => s.note);
  const hole = useLeisure((s) => s.hole);
  const strokes = useLeisure((s) => s.strokes);
  const rolling = useLeisure((s) => s.phase === "roll");
  const text =
    rolling
      ? "공이 어디까지 갈까요?"
      :     note === "ob"
      ? `말뚝 밖으로 나갔어요. ${OB_PENALTY}타를 더하고 안쪽에서 다시 쳐요.`
      : note === "water"
        ? `연못에 빠졌어요. ${WATER_PENALTY}타를 더하고 친 자리에서 다시 쳐요.`
        : strokes === 0
          ? HOLES[hole].tip
          : "점선을 깃발 쪽으로 돌리고 다시 쳐 보세요.";
  return (
    <div aria-live="polite" className={`min-h-10 text-sm font-semibold break-keep ${note ? "text-rose-700" : "text-slate-600"}`}>
      {text}
    </div>
  );
}

/** Power bar with a flag where the ball would just reach the target. Moves by styles, not by React, every frame. */
function Gauge() {
  const fill = useRef<HTMLDivElement>(null);
  const flag = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const { phase } = useLeisure.getState();
      const d = Math.hypot(golf.target[0] - golf.ball.x, golf.target[1] - golf.ball.z);
      const live = phase === "aim" || phase === "charge";
      if (fill.current) fill.current.style.width = `${(phase === "charge" ? golf.power : phase === "roll" ? golf.hitWith : 0) * 100}%`;
      if (flag.current) {
        flag.current.style.left = `${Math.min(1, d / golf.range) * 100}%`;
        flag.current.style.opacity = live ? "1" : "0.3";
      }
      if (left.current && live) left.current.textContent = `${metres(d)}m`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div className="mt-1 flex items-center gap-3">
      <div className="relative h-9 flex-1 rounded-xl bg-ink/10">
        <div className="absolute inset-0 overflow-hidden rounded-xl">
          <div ref={fill} className="h-full w-0 bg-gradient-to-r from-emerald-400 via-lime-400 to-orange-400" />
        </div>
        <div ref={flag} className="absolute -top-1 bottom-0 w-0">
          <svg viewBox="0 0 24 40" className="absolute -left-[3px] -top-0.5 h-11 w-6" aria-hidden>
            <path d="M3 1 V40" stroke="#1f2a30" strokeWidth="3" />
            <path d="M4 2 L22 8 L4 15 Z" fill="#f5b301" stroke="#1f2a30" strokeWidth="1.5" />
          </svg>
        </div>
      </div>
      <span ref={left} className="w-12 text-right text-sm font-bold tabular-nums text-slate-700" aria-label="깃발까지 거리" />
    </div>
  );
}

function Done({ onNext }: { onNext: () => void }) {
  const result = useLeisure((s) => s.result);
  const card = useLeisure((s) => s.card);
  const hole = useLeisure((s) => s.hole);
  const [again] = useState(() => () => useLeisure.getState().startHole(useLeisure.getState().hole));
  if (!result) return null;
  const par = HOLES[hole].par;
  const played = Object.keys(card.strokes);
  const soFar = cardTotal(card.strokes) - played.reduce((n, k) => n + HOLES[Number(k)].par, 0);
  const { round } = result;
  return (
    <div className="rise">
      <div className="flex items-baseline justify-between gap-3">
        <div className="text-2xl font-extrabold text-ink">
          {result.holed ? scoreName(result.strokes, par) : "여기까지!"}{" "}
          <span className="text-base font-semibold text-slate-600">{result.strokes}타</span>
        </div>
        {result.coins > 0 && <div className="font-bold text-amber-800">코인 +{result.coins}</div>}
      </div>
      <div className="mt-0.5 text-sm font-semibold break-keep text-slate-600">
        {round
          ? `9홀을 모두 돌았어요! 합계 ${round.total}타 (${versusPar(round.total - TOTAL_PAR)})${round.best ? ", 내 최고 기록이에요 🏆" : ""}`
          : result.practice
            ? "이미 점수표에 적은 홀이라 연습으로 쳤어요."
            : `지금까지 ${versusPar(soFar)}, 남은 홀 ${HOLES.length - played.length}개`}
      </div>
      <div className="mt-3 grid grid-cols-9 overflow-hidden rounded-xl border border-ink/10 text-center text-sm tabular-nums" aria-label="점수표">
        {HOLES.map((h, i) => {
          const n = card.strokes[i];
          return (
            <div key={i} className={i === hole ? "bg-accent/15" : ""}>
              <div className="bg-ink/5 text-xs font-semibold text-slate-600">{i + 1}</div>
              <div className={`py-1 font-bold ${n === undefined ? "text-slate-400" : n < h.par ? "text-emerald-700" : n > h.par ? "text-rose-700" : "text-ink"}`}>{n ?? "·"}</div>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex gap-2">
        <button onClick={again} className="min-h-14 rounded-2xl bg-ink/8 px-4 font-bold text-ink hover:bg-ink/15">
          이 홀 연습
        </button>
        <button data-golf="1" onClick={onNext} className="min-h-14 flex-1 rounded-2xl bg-accent text-lg font-bold text-white hover:brightness-110">
          {round ? "새 라운드 시작" : "다음 홀로"}
        </button>
      </div>
    </div>
  );
}
