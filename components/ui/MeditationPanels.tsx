"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { bell, breathSound, stopBreath } from "@/lib/ambient";
import { blooms } from "@/lib/mindGarden";
import { BREATHS, breathAt, minutesDone, type BreathPattern } from "@/lib/mindRoom";
import { streak, today, useStore } from "@/lib/store";
import { GuideRoom } from "./GuideRoom";
import { Button, Modal } from "./Modal";
import { MoodPicker } from "./MoodWeather";
import { SoundMixer } from "./SoundMixer";

const LENGTHS = [1, 3, 5, 10];

export function MeditationStats() {
  const m = useStore((s) => s.meditation);
  return (
    <p className="flex flex-wrap justify-center gap-x-4 gap-y-1 rounded-2xl bg-accent/10 px-3 py-2.5 text-sm font-semibold text-ink">
      <span>연못에 연꽃 {blooms(m.days)}송이</span>
      <span>연속 {streak(m.days)}일</span>
      <span>모두 {m.minutes}분</span>
      <span>{m.days.includes(today()) ? "오늘 했어요" : "오늘은 아직"}</span>
    </p>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: readonly (readonly [T, string])[]; value: T; onChange: (id: T) => void }) {
  return (
    <div className="mb-4 flex gap-1 rounded-xl bg-slate-100 p-1" role="tablist">
      {tabs.map(([id, label]) => (
        <button
          key={id}
          role="tab"
          aria-selected={value === id}
          onClick={() => onChange(id)}
          className={`min-h-11 flex-1 break-keep rounded-lg px-1 font-semibold transition max-sm:text-[15px] ${value === id ? "bg-white text-ink shadow-sm" : "text-slate-600 hover:text-ink"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function LengthPicker({ value, onChange, lengths = LENGTHS, disabled }: { value: number; onChange: (m: number) => void; lengths?: number[]; disabled?: boolean }) {
  return (
    <div className="flex items-center justify-center gap-2" role="group" aria-label="시간">
      {lengths.map((m) => (
        <button
          key={m}
          disabled={disabled}
          aria-pressed={value === m}
          onClick={() => onChange(m)}
          className={`min-h-11 rounded-full px-4 font-semibold disabled:opacity-50 ${value === m ? "bg-accent text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
        >
          {m}분
        </button>
      ))}
    </div>
  );
}

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** After a session: well done, and how is the weather inside? */
export function WellDone({ minutes, onAgain }: { minutes: number; onAgain: () => void }) {
  const setPanel = useStore((s) => s.setPanel);
  return (
    <div className="rise space-y-5 text-center">
      <div>
        <div className="text-5xl">🪷</div>
        <h3 className="mt-2 text-xl font-bold text-ink">{minutes}분 동안 잘 머물렀어요</h3>
        <p className="mt-1 break-keep text-slate-600">명상한 날마다 연못에 연꽃이 한 송이씩 피어요.</p>
      </div>
      <MoodPicker title="지금 마음 날씨는 어때요?" />
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="ghost" onClick={onAgain}>
          한 번 더 하기
        </Button>
        <Button onClick={() => setPanel("lotus")}>연못 보러 가기</Button>
      </div>
    </div>
  );
}

function Toggle({ on, onChange, children }: { on: boolean; onChange: (on: boolean) => void; children: ReactNode }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
    >
      <span className={`h-3 w-3 rounded-full ${on ? "bg-accent" : "bg-slate-300"}`} />
      {children} {on ? "켜짐" : "꺼짐"}
    </button>
  );
}

export function BreathPanel() {
  const [pattern, setPattern] = useState<BreathPattern>(BREATHS[0]);
  const [minutes, setMinutes] = useState(1);
  const [sound, setSound] = useState(true);
  const [buzz, setBuzz] = useState(false);
  const [state, setState] = useState<"ready" | "run" | "done">("ready");
  const [done, setDone] = useState(0);
  const log = useStore((s) => s.logMeditation);

  const finish = (m: number) => {
    setDone(m);
    setState(m ? "done" : "ready");
    if (m) log(m);
  };

  return (
    <Modal title="🌬️ 호흡 명상실">
      {state === "done" ? (
        <WellDone minutes={done} onAgain={() => setState("ready")} />
      ) : state === "run" ? (
        <Breathing pattern={pattern} minutes={minutes} sound={sound} buzz={buzz} onEnd={finish} />
      ) : (
        <div className="space-y-4">
          <MeditationStats />
          <div className="grid grid-cols-2 gap-2">
            {BREATHS.map((p) => (
              <button
                key={p.id}
                aria-pressed={pattern.id === p.id}
                onClick={() => setPattern(p)}
                className={`rounded-2xl border-2 px-3 py-2.5 text-left transition sm:px-4 sm:py-3 ${pattern.id === p.id ? "border-accent bg-accent/10" : "border-slate-200 hover:border-slate-300"}`}
              >
                <div className="font-bold text-ink">{p.name}</div>
                <div className="break-keep text-sm text-slate-600">{p.desc}</div>
              </button>
            ))}
          </div>
          <LengthPicker value={minutes} onChange={setMinutes} />
          <div className="flex flex-wrap justify-center gap-2">
            <Toggle on={sound} onChange={setSound}>
              숨소리 안내
            </Toggle>
            {typeof navigator !== "undefined" && "vibrate" in navigator && window.matchMedia("(pointer: coarse)").matches && (
              <Toggle on={buzz} onChange={setBuzz}>
                진동 안내
              </Toggle>
            )}
          </div>
          <div className="text-center">
            <Button onClick={() => setState("run")}>시작하기</Button>
            <p className="mt-3 break-keep text-sm text-slate-600">하루 첫 명상에 코인 10개를 받아요. 숨이 차거나 어지러우면 멈추고 편하게 쉬세요.</p>
          </div>
        </div>
      )}
    </Modal>
  );
}

function Breathing({ pattern, minutes, sound, buzz, onEnd }: { pattern: BreathPattern; minutes: number; sound: boolean; buzz: boolean; onEnd: (minutes: number) => void }) {
  const [t, setT] = useState(0);
  const end = useRef(onEnd);
  end.current = onEnd;

  useEffect(() => {
    const start = performance.now();
    bell(0, 0.12);
    let raf = 0;
    const tick = () => {
      const s = (performance.now() - start) / 1000;
      if (s >= minutes * 60) {
        bell(0, 0.25);
        end.current(minutes);
        return;
      }
      setT(s);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      stopBreath();
    };
  }, [minutes]);

  const { step, left, full, count } = breathAt(pattern, t);
  useEffect(() => {
    if (sound && step.move !== "hold") breathSound(step.move, step.sec);
    if (buzz) navigator.vibrate?.(step.move === "in" ? 60 : step.move === "out" ? [30, 70, 30] : 20);
  }, [count, step, sound, buzz]);

  return (
    <div className="flex flex-col items-center gap-4 py-2 short:flex-row short:justify-center short:gap-8 short:py-0">
      <div className="relative flex h-64 w-64 shrink-0 items-center justify-center short:h-48 short:w-48">
        <div className="absolute inset-0 rounded-full border-2 border-dashed border-accent/25" />
        <div className="absolute inset-0 rounded-full bg-accent/15" style={{ transform: `scale(${0.62 + 0.38 * full})` }} />
        <div className="absolute inset-0 rounded-full bg-accent" style={{ transform: `scale(${0.52 + 0.33 * full})` }} />
        <div className="relative text-center text-white" aria-live="polite">
          <div className="text-xl font-bold">{step.say}</div>
          <div className="text-4xl font-extrabold tabular-nums" aria-hidden>
            {left}
          </div>
        </div>
      </div>
      <div className="flex flex-col items-center gap-3">
        <p className="tabular-nums text-slate-600">남은 시간 {clock(Math.max(0, minutes * 60 - t))}</p>
        <Button variant="ghost" onClick={() => onEnd(minutesDone(t))}>
          {minutesDone(t) ? `여기까지 하기 (${minutesDone(t)}분)` : "그만하기"}
        </Button>
      </div>
    </div>
  );
}

export function SoundPanel() {
  const [tab, setTab] = useState<"mix" | "guide">("mix");
  return (
    <Modal title="🎐 소리 명상실">
      <Tabs
        tabs={[
          ["mix", "소리 섞기"],
          ["guide", "말로 이끄는 명상"],
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "mix" ? <SoundMixer /> : <GuideRoom />}
    </Modal>
  );
}
