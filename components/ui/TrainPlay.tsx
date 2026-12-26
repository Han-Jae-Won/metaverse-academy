"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowLeft, Check } from "lucide-react";
import { blip } from "@/lib/ambient";
import { warmupPyodide } from "@/lib/pyodide";
import { TRAINS, useRides, type TrainKind } from "@/lib/rides";
import { TRAIN_MISSIONS, atPlatform, command, fromStation, missionOpen, newTrain, type TrainState } from "@/lib/trainPlay";
import { useTrainNotes } from "@/lib/trainNotes";
import { runTrainLine } from "@/lib/trainRunner";
import { CodeKeys } from "./CodeKeys";
import { Button, Modal } from "./Modal";

const TrainYard = dynamic(() => import("@/components/scene/TrainYard"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-sm font-semibold text-slate-600">기차를 꺼내는 중이에요</div>,
});

const cheer = () => [523, 659, 784].forEach((f, i) => blip(f, 0.12, { when: i * 0.08, type: "triangle", gain: 0.1 }));
const toot = (n: number) => {
  for (let i = 0; i < Math.min(n, 5); i++) for (const f of [392, 494]) blip(f, 0.32, { when: i * 0.45, type: "sawtooth", gain: 0.035 });
};

type Say = { ok: boolean; text: string } | null;

/** One line of Python at a time drives a train round a small track. */
export function TrainPlay({ onBack }: { onBack: () => void }) {
  const done = useTrainNotes((s) => s.done);
  const finish = useTrainNotes((s) => s.finish);
  const mine = useRides((s) => s.train);
  const [kind, setKind] = useState<TrainKind>(mine ?? "steam");
  const [at, setAt] = useState(() => Math.max(0, TRAIN_MISSIONS.findIndex((m) => !done.includes(m.id))));
  const m = TRAIN_MISSIONS[at];
  // moves every frame, so it lives outside React's state
  const train = useRef<TrainState>(newTrain(m.start));
  /** The stop command was given: wait and see where the train comes to rest. */
  const halting = useRef(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [solved, setSolved] = useState(false);
  const [hint, setHint] = useState(false);
  const [say, setSay] = useState<Say>(null);
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    void warmupPyodide();
  }, []);

  const go = (i: number) => {
    train.current = newTrain(TRAIN_MISSIONS[i].start);
    halting.current = false;
    setAt(i);
    setCode("");
    setSolved(false);
    setHint(false);
    setSay(null);
  };
  const win = () => {
    setSolved(true);
    setSay({ ok: true, text: m.learned });
    cheer();
    finish(m.id);
  };
  const run = async () => {
    if (busy || solved || !code.trim()) return;
    setBusy(true);
    setSay(null);
    const mission = m;
    const r = await runTrainLine(code, mission.signal ?? "green");
    setBusy(false);
    if (r.error || !r.run) return setSay({ ok: false, text: r.error ?? "다시 실행해 주세요." });
    command(train.current, r.run.now);
    toot(r.run.now.filter((c) => c[0] === "horn").length);
    const v = mission.check(r.run);
    if (v === "halt") halting.current = true;
    else if (v.ok) win();
    else setSay({ ok: false, text: v.say });
  };
  const onRest = () => {
    if (!halting.current) return;
    halting.current = false;
    const t = train.current;
    if (atPlatform(t)) return win();
    setSay({ ok: false, text: `${fromStation(t.s) < 0 ? "역에 닿기 전에 멈췄어요." : "역을 지나쳐 멈췄어요."} train.go()로 다시 출발해서 한 번 더 해 보세요.` });
  };

  const last = at === TRAIN_MISSIONS.length - 1;
  const input = !solved;
  return (
    <Modal
      wide
      title={
        <span className="flex items-center gap-1">
          <button onClick={onBack} aria-label="돌아가기" className="-ml-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-ink">
            <ArrowLeft size={22} />
          </button>
          기차 명령 놀이
        </span>
      }
    >
      <ol className="mb-3 flex gap-1.5 overflow-x-auto pb-1" aria-label="과제">
        {TRAIN_MISSIONS.map((x, i) => (
          <li key={x.id} className="shrink-0">
            <button
              onClick={() => go(i)}
              disabled={busy || !missionOpen(i, done)}
              aria-current={i === at ? "step" : undefined}
              className={`flex min-h-10 items-center gap-1 rounded-full px-3.5 text-sm font-semibold transition pointer-coarse:min-h-11 ${i === at ? "bg-ink text-white" : "bg-slate-100 text-slate-700 enabled:hover:bg-slate-200 disabled:text-slate-400"}`}
            >
              {done.includes(x.id) && <Check size={14} strokeWidth={3} aria-label="성공" />}
              {x.title}
            </button>
          </li>
        ))}
      </ol>
      <div className="gap-5 sm:grid sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <div className="h-44 overflow-hidden rounded-2xl bg-[#cfe6ee] sm:h-80 short:h-40">
            <TrainYard train={train} kind={kind} signal={m.signal ?? null} onRest={onRest} />
          </div>
          <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="기차 고르기">
            {TRAINS.map((t) => (
              <button
                key={t.id}
                onClick={() => setKind(t.id)}
                aria-pressed={kind === t.id}
                className={`min-h-9 shrink-0 whitespace-nowrap rounded-full px-3 text-sm font-semibold pointer-coarse:min-h-11 ${kind === t.id ? "bg-ink text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
              >
                {t.emoji} {t.name}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 min-w-0 sm:mt-0">
          <h3 className="break-keep text-lg font-bold leading-snug text-ink">{m.goal}</h3>
          <div className="mt-3 overflow-hidden rounded-2xl bg-slate-900">
            {m.signal && <div className="px-4 pt-3 font-mono text-sm text-slate-300">signal = &quot;{m.signal}&quot;</div>}
            <textarea
              ref={area}
              value={code}
              readOnly={!input}
              rows={1}
              // one line only: Enter runs it
              onChange={(e) => setCode(e.target.value.replace(/\n/g, " ").replace(/[“”]/g, '"').replace(/[‘’]/g, "'"))}
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                e.preventDefault();
                void run();
              }}
              placeholder={at === 0 ? "train." : ""}
              aria-label="파이썬 명령 한 줄"
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              className="block w-full resize-none bg-transparent px-4 py-3 font-mono text-base leading-6 text-emerald-200 outline-none [field-sizing:content] placeholder:text-slate-500"
            />
            {input && <CodeKeys area={area} onChange={setCode} />}
          </div>
          {input && (
            <div className="mt-2 flex gap-2">
              <Button variant="ghost" onClick={() => setHint(!hint)}>
                힌트
              </Button>
              <Button onClick={run} disabled={busy || !code.trim()} className="flex-1">
                {busy ? "실행하는 중" : "실행"}
              </Button>
            </div>
          )}
          {hint && input && <p className="mt-2 break-keep rounded-xl bg-amber-50 px-4 py-2.5 text-[15px] text-amber-950">{m.hint}</p>}
          <div aria-live="polite">
            {say && (
              <p className={`mt-2 break-keep rounded-xl px-4 py-2.5 text-[15px] ${say.ok ? "bg-emerald-50 text-emerald-950" : "bg-rose-50 text-rose-950"}`}>
                {say.ok && <b>성공! </b>}
                {say.text}
              </p>
            )}
          </div>
          {solved && (
            <Button onClick={() => (last ? onBack() : go(at + 1))} className="mt-3 min-h-14 w-full text-lg short:min-h-12">
              {last ? "놀이 마치기" : `다음: ${TRAIN_MISSIONS[at + 1].title}`}
            </Button>
          )}
          <details className="mt-3 text-sm text-slate-700">
            <summary className="min-h-8 cursor-pointer font-semibold">기차가 아는 명령</summary>
            <ul className="mt-1 space-y-1 break-keep">
              {(
                [
                  ["train.go()", "출발"],
                  ["train.stop()", "멈춤"],
                  ["train.speed(3)", "속도 바꾸기, 1부터 5까지"],
                  ["train.horn()", "기적 울리기"],
                ] as const
              ).map(([c, ko]) => (
                <li key={c}>
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-ink">{c}</code> {ko}
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </Modal>
  );
}
