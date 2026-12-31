"use client";

import { useEffect, useState } from "react";
import { OX_O_POS } from "@/components/scene/layout";
import { POSE_SECONDS, usePhoto } from "@/components/scene/PhotoBooth";
import { teleportRequest } from "@/components/scene/Player";
import { skipTrip, useTrip } from "@/components/scene/Trip";
import { useGraphics } from "@/lib/graphics";
import { getOxSnapshot, useOxEvent } from "@/lib/oxEvent";
import { today, useStore } from "@/lib/store";
import { useStudy } from "@/lib/study";
import { spatial } from "@/lib/wasmSpatial";
import { RIDES } from "@/lib/world/map";
import { RideButtons } from "./DriveBar";

/** Banner while riding, with a way to skip the trip, and the fade when boarding and arriving. */
export function TripBanner() {
  const active = useTrip((s) => s.active);
  const cut = useTrip((s) => s.cut);
  return (
    <>
      {cut > 0 && <div key={cut} className="trip-cut" aria-hidden />}
      {active && (
        <div className="fixed left-1/2 top-[7.75rem] z-30 flex w-max max-w-[calc(100vw-1rem)] -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full py-1.5 pl-4 pr-1.5 text-sm font-semibold glass-dark sm:top-20 sm:pl-5 short:top-16">
          <span className="mr-1 truncate">
            {active.ride ?? `${RIDES[active.mode].emoji} ${RIDES[active.mode].name}`}
            <span className="max-sm:hidden"> · {active.name} 가는 중</span>
          </span>
          <RideButtons horn={active.mode === "car" || active.mode === "train" || active.mode === "ship"} />
          <button onClick={skipTrip} className="min-h-10 rounded-full bg-white/20 px-3.5 text-[13px] hover:bg-white/30 pointer-coarse:min-h-11">
            바로 도착
          </button>
        </div>
      )}
    </>
  );
}

/** Non-blocking Pomodoro Study / Campfire focus bar. */
export function FocusBanner() {
  const mode = useStudy((s) => s.mode);
  const subject = useStudy((s) => s.subject);
  const endAt = useStudy((s) => s.endAt);
  const startedAt = useStudy((s) => s.startedAt);
  const stop = useStudy((s) => s.stop);
  const finishStudy = useStudy((s) => s.finishStudy);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (mode === "idle") return;
    const t = setInterval(() => {
      const cur = Date.now();
      setNow(cur);
      const st = useStudy.getState();
      if (st.mode === "study" && st.endAt && cur >= st.endAt) {
        finishStudy();
      }
      if (st.mode === "campfire" && st.startedAt && cur - st.startedAt >= 60_000) {
        const d = today();
        if (st.campfireRewardedDay !== d) {
          useStudy.setState({ campfireRewardedDay: d });
          useStore.getState().addCoins(10, "1분 불멍 힐링 완료! 🔥");
        }
      }
    }, 500);
    return () => clearInterval(t);
  }, [mode, finishStudy]);

  if (mode === "idle") return null;

  if (mode === "campfire") {
    const elapsed = startedAt ? Math.floor((now - startedAt) / 1000) : 0;
    const mm = Math.floor(elapsed / 60);
    const ss = String(elapsed % 60).padStart(2, "0");
    return (
      <div className="fixed left-1/2 top-16 z-20 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap glass-dark rounded-full py-2 pl-5 pr-2 text-xs font-semibold sm:top-20 sm:text-sm">
        <span>🔥 불멍 중 · {mm}:{ss}</span>
        <button onClick={stop} className="rounded-full bg-white/20 px-3.5 py-0.5 text-xs hover:bg-white/30 pointer-coarse:min-h-10">
          일어나기
        </button>
      </div>
    );
  }

  const left = endAt ? Math.max(0, Math.ceil((endAt - now) / 1000)) : 0;
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div className="fixed left-1/2 top-16 z-20 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap glass-dark rounded-full py-2 pl-5 pr-2 text-xs font-semibold sm:top-20 sm:text-sm">
      <span>
        📖 {subject} 집중 중 · {mm}:{ss}
      </span>
      <button onClick={stop} className="rounded-full bg-white/20 px-3.5 py-0.5 text-xs hover:bg-white/30 pointer-coarse:min-h-10">
        그만하기
      </button>
    </div>
  );
}

/** Live non-blocking OX Quiz question banner at top-center. */
export function OxBanner() {
  const practiceStartedAt = useOxEvent((s) => s.practiceStartedAt);
  const practiceSeed = useOxEvent((s) => s.practiceSeed);
  const myZone = useOxEvent((s) => s.myZone);
  const stopPractice = useOxEvent((s) => s.stopPractice);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  const snap = getOxSnapshot(practiceStartedAt, practiceSeed, now);
  if (!snap.active || !snap.question) return null;

  return (
    <div className="fixed left-1/2 top-16 z-30 w-[92vw] max-w-lg -translate-x-1/2 glass-dark rounded-2xl px-5 py-4 text-center sm:top-20 short:top-16 short:max-w-md short:py-2">
      <div className="flex items-center justify-between text-xs font-bold text-amber-300">
        <span>
          {snap.isPractice ? "🎯 연습 OX 퀴즈" : "📢 매시 정각 단체 OX"} · {snap.round}/{snap.totalRounds} ({snap.question.category})
        </span>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-white">⏱️ {snap.secondsLeft}초</span>
          {snap.isPractice && (
            <button onClick={stopPractice} className="-my-2 -mr-3 flex h-11 w-11 items-center justify-center text-base text-slate-300 hover:text-white" aria-label="연습 퀴즈 그만하기">
              ✕
            </button>
          )}
        </div>
      </div>
      <div className="mt-1.5 text-base font-extrabold leading-snug sm:text-lg">{snap.question.q}</div>
      {snap.phase === "pick" ? (
        <div className="mt-2 flex items-center justify-center gap-3 text-xs">
          <span className={myZone ? "font-bold text-emerald-300" : "text-slate-300"}>
            {myZone ? `내 위치: ${myZone === "O" ? "⭕ O 존" : "❌ X 존"}` : "광장 바닥의 ⭕ O / ❌ X 원 안으로 이동하세요!"}
          </span>
          {!myZone && (
            <button
              onClick={() => (teleportRequest.current = [OX_O_POS[0] + 5.2, OX_O_POS[1] + 4.3])}
              className="shrink-0 whitespace-nowrap rounded-full bg-white/20 px-3.5 py-0.5 font-bold hover:bg-white/30 pointer-coarse:min-h-11"
            >
              광장으로 이동
            </button>
          )}
        </div>
      ) : (
        <div className="mt-2 rounded-xl bg-white/15 px-3 py-1.5 text-xs">
          <b className="text-emerald-300">정답: {snap.question.answer === "O" ? "⭕ O" : "❌ X"}</b> · {snap.question.explain}
        </div>
      )}
    </div>
  );
}

/** Counts down to a landmark picture, so you can pose. */
export function PhotoCountdown() {
  const aim = usePhoto((s) => s.aim);
  const [left, setLeft] = useState(POSE_SECONDS);
  useEffect(() => {
    if (!aim) return;
    const tick = () => setLeft(Math.max(1, Math.ceil((aim.at - performance.now()) / 1000)));
    tick();
    const t = setInterval(tick, 100);
    return () => clearInterval(t);
  }, [aim]);
  if (!aim) return null;
  return (
    <div role="status" className="glass-dark rise pointer-events-none fixed inset-x-0 top-20 z-30 mx-auto flex w-fit max-w-[calc(100vw-1.5rem)] items-center gap-3 rounded-2xl px-5 py-3 short:top-16">
      <span className="text-3xl font-extrabold tabular-nums">{left}</span>
      <span className="text-sm font-semibold">곧 찍어요. 동작 버튼으로 포즈를 잡아 보세요!</span>
    </div>
  );
}

/** Live FPS / Renderer / WASM telemetry pill when toggled on. */
export function PerfBadge() {
  const show = useGraphics((s) => s.showPerf);
  const fps = useGraphics((s) => s.fps);
  const drawCalls = useGraphics((s) => s.drawCalls);
  const backend = useGraphics((s) => s.activeBackend);
  if (!show) return null;
  return (
    <div className="pointer-events-none fixed bottom-24 right-3 z-30 rounded-xl bg-slate-900/80 px-3 py-1.5 font-mono text-[11px] font-bold text-emerald-300 shadow-lg backdrop-blur sm:bottom-36">
      {backend.toUpperCase()} · {spatial.backend.toUpperCase()} · {fps} FPS · {drawCalls} draws
    </div>
  );
}
