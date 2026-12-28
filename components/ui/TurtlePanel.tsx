"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { MAX_WORKS, useCodeNotes, usePlazaDrawing } from "@/lib/codeNotes";
import { reducedMotion } from "@/lib/motion";
import { warmupPyodide } from "@/lib/pyodide";
import { SAMPLES, TURTLE_BONUS, TURTLE_MISSIONS, TURTLE_REWARD, missing, missionReady, strokesOf, type Op } from "@/lib/turtle";
import { PAPER_SIDE, TurtlePainter } from "@/lib/turtlePaint";
import { runTurtle } from "@/lib/turtleRunner";
import { Note, bad, good } from "./AiParts";
import { CodeArea } from "./CodeArea";
import { Button, Modal } from "./Modal";
import { PyHint } from "./PyHint";

/** Canvas pixels: sharp enough on phones too. */
const PIXELS = 840;
/** Steps a second, and the longest a drawing may take. */
const PACE = 260;
const LONGEST = 7;

/** The paper with the turtle on it. A new `ops` list is drawn from the start; `onDone` comes when the last line is there. */
function Paper({ ops, outline, onDone }: { ops: Op[]; outline?: Op[]; onDone: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const turtle = useRef<SVGSVGElement>(null);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const g = canvas.current?.getContext("2d");
    if (!g) return;
    const p = new TurtlePainter(g, ops);
    const place = () => {
      const t = turtle.current;
      if (!t) return;
      t.style.left = `${50 + (p.x / PAPER_SIDE) * 100}%`;
      t.style.top = `${50 - (p.y / PAPER_SIDE) * 100}%`;
      t.style.transform = `translate(-50%, -50%) rotate(${-p.heading}deg)`;
      t.style.opacity = p.shown ? "1" : "0";
    };
    place();
    if (!ops.length) return;
    if (reducedMotion()) p.finish();
    const pace = Math.max(PACE, p.length / LONGEST);
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      p.walk((Math.min(100, now - last) / 1000) * pace);
      last = now;
      place();
      if (p.done) done.current();
      else frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [ops]);
  return (
    <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-2xl bg-white short:max-w-[62dvh]">
      <canvas ref={canvas} width={PIXELS} height={PIXELS} className="block h-full w-full" role="img" aria-label="거북이가 그린 그림" />
      {outline && (
        <svg viewBox={`${-PAPER_SIDE / 2} ${-PAPER_SIDE / 2} ${PAPER_SIDE} ${PAPER_SIDE}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <path d={strokesOf(outline).strokes.map(([a, b, c, d]) => `M${a} ${-b}L${c} ${-d}`).join("")} fill="none" stroke="#7c8b93" strokeOpacity={0.75} strokeWidth={1.8} strokeDasharray="1 5" strokeLinecap="round" />
        </svg>
      )}
      {/* over the canvas, which would hide an inset shadow of the box */}
      <div className="pointer-events-none absolute inset-0 rounded-2xl border border-slate-300" />
      <svg ref={turtle} viewBox="-16 -16 32 32" className="pointer-events-none absolute w-[8%]" aria-hidden>
        <g fill="#7fb069">
          <circle cx="11" r="4.2" />
          {[[6, 8], [6, -8], [-6, 8], [-6, -8]].map(([x, y]) => (
            <ellipse key={`${x}${y}`} cx={x} cy={y} rx="4" ry="2.8" transform={`rotate(${x * y > 0 ? 40 : -40} ${x} ${y})`} />
          ))}
          <path d="M-9 -2L-14 0L-9 2Z" />
        </g>
        <circle r="8.6" fill="#2f7a55" />
        <path d="M0 -5L4.5 -2.4V2.6L0 5.2L-4.5 2.6V-2.4Z" fill="#4f9c74" />
        <circle cx="12.6" cy="1.7" r="0.8" fill="#13241b" />
        <circle cx="12.6" cy="-1.7" r="0.8" fill="#13241b" />
      </svg>
    </div>
  );
}

const NOTHING: Op[] = [];
type Result = { ops: Op[]; error: string | null; output: string; code: string };

/** The drawing studio: pictures to trace with real turtle code, and free drawing to keep and hang in the plaza. */
export function TurtlePanel() {
  const done = useCodeNotes((s) => s.turtle);
  // -1 is the free studio
  const [at, setAt] = useState(() => TURTLE_MISSIONS.findIndex((m) => !done.includes(m.id)));
  useEffect(() => {
    void warmupPyodide();
  }, []);
  return (
    <Modal title="거북이 그림 공방" wide>
      <ol className="mb-4 flex gap-1.5 overflow-x-auto pb-1" aria-label="그림 고르기">
        <li className="shrink-0">
          <Chip on={at === -1} onClick={() => setAt(-1)}>
            자유 그림
          </Chip>
        </li>
        {TURTLE_MISSIONS.map((m, i) => (
          <li key={m.id} className="shrink-0">
            <Chip on={at === i} disabled={!missionReady(i, done)} onClick={() => setAt(i)}>
              {done.includes(m.id) && <Check size={14} strokeWidth={3} aria-label="성공" />}
              {i + 1}. {m.title}
            </Chip>
          </li>
        ))}
      </ol>
      {at === -1 ? <FreeStudio /> : <MissionView key={at} at={at} onNext={() => setAt(at + 1 < TURTLE_MISSIONS.length ? at + 1 : -1)} />}
    </Modal>
  );
}

function Chip({ on, disabled, onClick, children }: { on: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-pressed={on}
      className={`flex min-h-10 items-center gap-1 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold transition pointer-coarse:min-h-11 ${on ? "bg-ink text-white" : "bg-slate-100 text-slate-700 enabled:hover:bg-slate-200 disabled:text-slate-600"}`}
    >
      {children}
    </button>
  );
}

/** Runs the code and holds what came of it, until the next run. */
function useStudio(first: string) {
  const [code, setCode] = useState(first);
  const [busy, setBusy] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [ran, setRan] = useState<Result | null>(null);
  const run = async () => {
    if (busy) return;
    setBusy(true);
    setRan(null);
    const r = await runTurtle(code);
    setRan({ ...r, code });
    setDrawing(r.ops.length > 0);
    setBusy(false);
  };
  const load = (next: string) => {
    setCode(next);
    setRan(null);
    setDrawing(false);
  };
  return { code, setCode, busy, drawing, ran, run, load, stopDrawing: () => setDrawing(false) };
}

/** Under the paper, clear of it: what you press and what you watch are on screen together. */
function RunButtons({ s, first }: { s: ReturnType<typeof useStudio>; first: string }) {
  return (
    <div className="mt-4 grid grid-cols-[1fr_auto] gap-3">
      <Button onClick={s.run} disabled={s.busy} className="min-h-12 text-lg">
        {s.busy ? "그리는 중..." : "그려 보기"}
      </Button>
      <Button variant="ghost" onClick={() => s.load(first)} className="min-h-12">
        되돌리기
      </Button>
    </div>
  );
}

function Editor({ s }: { s: ReturnType<typeof useStudio> }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-slate-900">
      <CodeArea code={s.code} onChange={s.setCode} onRun={s.run} label="거북이 파이썬 코드" rows={6} />
      {s.ran?.error && <PyHint error={s.ran.error} code={s.ran.code} />}
      {s.ran?.error && !/(Error|Exception)\b/.test(s.ran.error) && <p className="break-keep bg-rose-50 px-4 py-3 text-sm text-rose-950">{s.ran.error}</p>}
      {s.ran?.output && <pre className="max-h-32 overflow-auto whitespace-pre-wrap bg-black p-4 font-mono text-sm text-slate-100">{s.ran.output}</pre>}
    </div>
  );
}

function MissionView({ at, onNext }: { at: number; onNext: () => void }) {
  const m = TURTLE_MISSIONS[at];
  const s = useStudio(m.starter);
  const [hint, setHint] = useState(false);
  const [say, setSay] = useState<{ ok: boolean; text: string; coins: number } | null>(null);
  const finish = useCodeNotes((x) => x.finishTurtle);
  const judge = () => {
    s.stopDrawing();
    if (!s.ran || s.ran.error) return;
    const text = missing(m, s.ran.code, s.ran.ops);
    if (text) {
      bad();
      return setSay({ ok: false, text, coins: 0 });
    }
    good();
    setSay({ ok: true, text: "점선을 모두 그렸어요!", coins: finish(m.id) });
  };
  const run = () => {
    setSay(null);
    return s.run();
  };
  const studio = { ...s, run, load: (c: string) => (setSay(null), s.load(c)) };
  const nothing = s.ran && !s.ran.error && !s.ran.ops.length;
  return (
    <div className="gap-6 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div>
        <h3 className="mb-3 break-keep text-lg font-bold leading-snug text-ink">{m.goal}</h3>
        <Paper ops={s.ran?.ops ?? NOTHING} outline={m.target} onDone={judge} />
        <RunButtons s={studio} first={m.starter} />
        {s.ran?.error && <Note ok={false}>코드에 고칠 곳이 있어요. 코드 칸 아래 설명을 읽어 보세요.</Note>}
        {(say || nothing) && <Note ok={!!say?.ok}>{say ? say.text : "거북이가 아직 움직이지 않았어요."}{say && say.coins > 0 && <b> 코인 +{say.coins}</b>}</Note>}
        {say?.ok && (
          <Button onClick={onNext} className="mt-3 min-h-12 w-full">
            {at + 1 < TURTLE_MISSIONS.length ? `다음 그림: ${TURTLE_MISSIONS[at + 1].title}` : "자유 그림 그리기"}
          </Button>
        )}
      </div>
      <div className="mt-6 min-w-0 sm:mt-0">
        <p className="mb-3 break-keep text-[15px] leading-relaxed text-slate-700">{m.teach}</p>
        <Editor s={studio} />
        {!say?.ok && (
          <>
            {hint && <p className="mt-3 break-keep rounded-2xl bg-slate-100 px-4 py-3 text-[15px] text-slate-700">{m.hint}</p>}
            {!hint && (
              <Button variant="ghost" onClick={() => setHint(true)} className="mt-3">
                힌트 보기
              </Button>
            )}
          </>
        )}
        <p className="mt-3 break-keep text-sm text-slate-600">
          그림마다 처음 성공하면 코인 {TURTLE_REWARD}개, {TURTLE_MISSIONS.length}개를 모두 그리면 {TURTLE_BONUS}개를 더 받아요.
        </p>
      </div>
    </div>
  );
}

function FreeStudio() {
  const works = useCodeNotes((x) => x.works);
  const { keep, drop } = useCodeNotes.getState();
  const hung = usePlazaDrawing((x) => x.hung);
  const [first, setFirst] = useState(SAMPLES[0].code);
  const [title, setTitle] = useState("");
  const [say, setSay] = useState<{ ok: boolean; text: string } | null>(null);
  const s = useStudio(first);
  const open = (code: string, name: string) => {
    setFirst(code);
    setTitle(name);
    setSay(null);
    s.load(code);
  };
  const ready = !!s.ran && !s.ran.error && !s.drawing && s.ran.ops.length > 0;
  const hang = () => {
    const ok = usePlazaDrawing.getState().hang({ title: title.trim() || "내 그림", ops: s.ran!.ops });
    setSay({ ok, text: ok ? "광장의 거북이 로봇이 이 그림을 그려요. 광장 남쪽으로 가 보세요. 이 기기에서 나에게만 보여요." : "선이 너무 많아 광장에는 걸 수 없어요. 조금 더 단순한 그림으로 해 주세요." });
  };
  return (
    <div className="gap-6 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div>
        <Paper ops={s.ran?.ops ?? NOTHING} onDone={s.stopDrawing} />
        <RunButtons s={s} first={first} />
        {s.ran?.error && <Note ok={false}>코드에 고칠 곳이 있어요. 코드 칸 아래 설명을 읽어 보세요.</Note>}
        {ready && (
          <div className="rise mt-6 space-y-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={16}
              placeholder="그림 이름"
              aria-label="그림 이름"
              className="min-h-11 w-full rounded-xl border border-slate-300 px-3 text-base outline-none focus:border-accent"
            />
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="ghost"
                onClick={() => {
                  const no = keep(title, s.ran!.code);
                  setSay({ ok: !no, text: no ?? "내 작품에 저장했어요." });
                }}
              >
                작품 저장
              </Button>
              <Button onClick={hang}>광장에 걸기</Button>
            </div>
          </div>
        )}
        {say && <Note ok={say.ok}>{say.text}</Note>}
        {hung && (
          <p className="mt-3 flex items-center justify-between gap-2 text-sm text-slate-700">
            <span className="min-w-0 truncate">지금 광장에는 &lsquo;{hung.title}&rsquo;</span>
            <button onClick={() => usePlazaDrawing.getState().hang(null)} className="min-h-10 shrink-0 font-semibold text-accent">
              내리기
            </button>
          </p>
        )}
      </div>
      <div className="mt-6 min-w-0 sm:mt-0">
        <p className="mb-2 break-keep text-[15px] text-slate-700">보기를 하나 골라 숫자와 색을 바꿔 보세요. 여기서 쓴 코드는 컴퓨터에 설치한 파이썬에서도 똑같이 그려져요.</p>
        <div className="mb-3 flex flex-wrap gap-1.5">
          {SAMPLES.map((x) => (
            <Chip key={x.id} on={first === x.code} onClick={() => open(x.code, "")}>
              {x.title}
            </Chip>
          ))}
        </div>
        <Editor s={s} />
        <h3 className="mt-5 font-bold text-ink">
          내 작품 {works.length}/{MAX_WORKS}
        </h3>
        {works.length === 0 && <p className="mt-1 break-keep text-sm text-slate-600">그림을 그린 다음 저장하면 여기에 모여요.</p>}
        <ul className="mt-2 grid gap-1.5">
          {works.map((w) => (
            <li key={w.id} className="flex items-center rounded-xl bg-slate-100">
              <button onClick={() => open(w.code, w.title)} className="min-h-11 min-w-0 flex-1 truncate px-4 text-left font-semibold text-ink">
                {w.title}
              </button>
              <button onClick={() => drop(w.id)} aria-label={`${w.title} 지우기`} className="flex h-11 w-11 shrink-0 items-center justify-center text-slate-500 hover:text-rose-700">
                <Trash2 size={17} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
