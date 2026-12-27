"use client";

import { useEffect, useRef, useState } from "react";
import { bell } from "@/lib/ambient";
import { MIXES, MIX_MAX, MIX_SOUNDS, minutesDone, toggleMix, type Mix, type MixId } from "@/lib/mindRoom";
import { playMix, stopMix } from "@/lib/soundMix";
import { useStore } from "@/lib/store";
import { LengthPicker, MeditationStats, WellDone, clock } from "./MeditationPanels";
import { Button } from "./Modal";

/** Up to four nature sounds at once, each with its own volume. The timer runs while anything plays. */
export function SoundMixer() {
  const [mix, setMix] = useState<Mix>({});
  const [minutes, setMinutes] = useState(3);
  const [spent, setSpent] = useState(0);
  const [done, setDone] = useState(0);
  const log = useStore((s) => s.logMeditation);
  const toast = useStore((s) => s.showToast);
  const on = Object.keys(mix).length > 0;
  const started = useRef(0);

  useEffect(() => playMix(mix), [mix]);
  useEffect(() => stopMix, []);

  const finish = (m: number) => {
    setMix({});
    setSpent(0);
    if (!m) return;
    setDone(m);
    log(m);
  };

  useEffect(() => {
    if (!on) return;
    started.current = Date.now();
    const id = setInterval(() => {
      const s = (Date.now() - started.current) / 1000;
      if (s < minutes * 60) return setSpent(s);
      bell(0, 0.25);
      finish(minutes);
    }, 500);
    return () => clearInterval(id);
    // the length cannot change while it runs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, minutes]);

  if (done) return <WellDone minutes={done} onAgain={() => setDone(0)} />;

  const press = (id: MixId) => {
    const next = toggleMix(mix, id);
    if (next === mix) toast(`소리는 ${MIX_MAX}가지까지 섞을 수 있어요. 하나를 끄고 골라 보세요`);
    // turning the last one off ends the session
    else if (!Object.keys(next).length) finish(minutesDone(spent));
    else setMix(next);
  };

  return (
    <div className="space-y-4">
      {/* on top, so a phone shows it without scrolling */}
      {on ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-accent/10 py-1.5 pl-4 pr-1.5">
          <span className="font-semibold tabular-nums text-ink">남은 시간 {clock(Math.max(0, minutes * 60 - spent))}</span>
          <Button variant="ghost" className="!bg-white" onClick={() => finish(minutesDone(spent))}>
            {minutesDone(spent) ? `여기까지 하기 (${minutesDone(spent)}분)` : "모두 끄기"}
          </Button>
        </div>
      ) : (
        <MeditationStats />
      )}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {MIXES.map((m) => (
          <button key={m.name} onClick={() => setMix(m.mix)} className="min-h-11 break-keep rounded-xl bg-slate-100 px-2 py-2 text-sm font-semibold text-ink transition hover:bg-slate-200">
            {m.emoji} {m.name}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {MIX_SOUNDS.map((s) => {
          const volume = mix[s.id];
          const playing = volume !== undefined;
          return (
            <div key={s.id} className={`rounded-2xl border-2 text-center transition ${playing ? "border-accent bg-accent/10" : "border-slate-200"}`}>
              <button onClick={() => press(s.id)} aria-pressed={playing} data-mix={s.id} className="w-full px-1 pb-1 pt-3">
                <span className="block text-3xl">{s.emoji}</span>
                <span className="mt-1 block break-keep font-bold text-ink max-sm:text-sm">{s.name}</span>
              </button>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={volume ?? 0.6}
                disabled={!playing}
                aria-label={`${s.name} 크기`}
                onChange={(e) => setMix({ ...mix, [s.id]: Number(e.target.value) })}
                className={`h-9 w-[80%] accent-[var(--accent)] ${playing ? "" : "invisible"}`}
              />
            </div>
          );
        })}
      </div>
      {!on && (
        <>
          <LengthPicker value={minutes} onChange={setMinutes} lengths={[3, 5, 10, 20]} />
          <p className="break-keep text-center text-sm text-slate-600">시간을 고르고 소리를 누르면 시작해요. 눈을 감고 소리에만 귀 기울여 보세요.</p>
        </>
      )}
    </div>
  );
}
