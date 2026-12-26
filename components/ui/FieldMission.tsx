"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FIELD_MISSIONS, FIELD_REWARD, type BuildStep, type ChooseStep, type CodeStep, type FieldMission as Mission, type Step } from "@/lib/fieldMissions";
import { runCases, type CaseResult } from "@/lib/fieldRunner";
import { useAdventure } from "@/lib/adventure";
import { useContent } from "@/lib/content-client";
import { shuffle } from "@/lib/games";
import { warmupPyodide } from "@/lib/pyodide";
import { speakEn } from "@/lib/speech";
import { CodeKeys } from "./CodeKeys";
import { English, ListenBar } from "./Listen";
import { Button, ProgressBar } from "./Modal";
import { PyHint } from "./PyHint";

/** The card inside a landmark window that starts its field mission. */
export function FieldMissionCard({ landmarkId, onStart }: { landmarkId: string; onStart: () => void }) {
  const m = FIELD_MISSIONS[landmarkId];
  const done = useAdventure((s) => s.fieldDone.includes(landmarkId));
  if (!m) return null;
  return (
    <button
      onClick={onStart}
      className="flex w-full items-center gap-3 rounded-2xl border border-accent/40 bg-accent/5 p-4 text-left transition hover:border-accent"
    >
      <span className="text-3xl">{m.emoji}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold text-accent">🎒 현장 미션 · {m.kind === "english" ? "영어" : "파이썬"}</span>
        <span className="block font-bold text-ink">{m.title}</span>
      </span>
      <span className="shrink-0 text-sm font-bold text-accent">{done ? "✅ 완료" : `+${FIELD_REWARD}`}</span>
    </button>
  );
}

export function FieldMission({ landmarkId, onBack }: { landmarkId: string; onBack: () => void }) {
  const m = FIELD_MISSIONS[landmarkId];
  const [step, setStep] = useState(0);
  // Whether the reward is new is decided once, before finishing marks it done.
  const [firstTime] = useState(() => !useAdventure.getState().fieldDone.includes(landmarkId));

  const next = () => {
    if (step === m.steps.length - 1) useAdventure.getState().passField(landmarkId);
    setStep(step + 1);
  };

  if (step >= m.steps.length)
    return (
      <div className="space-y-3 py-6 text-center">
        <div className="text-6xl">🎉</div>
        <div className="text-2xl font-extrabold text-slate-800">미션 성공!</div>
        <p className="mx-auto max-w-md text-slate-700">{m.ending}</p>
        <p className="font-semibold text-emerald-700">{firstTime ? `코인 ${FIELD_REWARD}개를 받았어요.` : "코인은 처음 성공할 때 한 번만 받아요."}</p>
        <div className="flex justify-center gap-2 pt-2">
          <Button variant="ghost" onClick={() => setStep(0)}>
            다시 하기
          </Button>
          <Button onClick={onBack}>명소로 돌아가기</Button>
        </div>
      </div>
    );

  return <StepRunner steps={m.steps} step={step} host={m.host} intro={m.intro} lessons={[m.lesson]} back="← 명소" onBack={onBack} onNext={next} endLabel="미션 마치기" />;
}

/** One step at a time, with progress, a way back and the lesson to look things up in. Village stories use it as well. */
export function StepRunner({
  steps,
  step,
  host,
  intro,
  lessons,
  back,
  onBack,
  onNext,
  endLabel,
}: {
  steps: Step[];
  step: number;
  host?: Mission["host"];
  intro?: string;
  lessons: Mission["lesson"][];
  back: string;
  onBack: () => void;
  onNext: () => void;
  endLabel: string;
}) {
  const s = steps[step];
  const label = step === steps.length - 1 ? endLabel : "다음 →";
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600 hover:bg-slate-200 pointer-coarse:min-h-10">
          {back}
        </button>
        <ProgressBar value={step / steps.length} color="bg-accent" />
        <span className="shrink-0 text-sm font-bold text-slate-500">
          {step + 1} / {steps.length}
        </span>
      </div>
      {step === 0 && intro && <p className="text-slate-600">{intro}</p>}
      {s.kind === "choose" && <Choose key={step} s={s} host={host} onNext={onNext} label={label} />}
      {s.kind === "build" && <Build key={step} s={s} host={host} onNext={onNext} label={label} />}
      {s.kind === "code" && <Code key={step} s={s} onNext={onNext} label={label} />}
      {lessons.map((l) => (
        <Review key={l.id} lesson={l} />
      ))}
    </div>
  );
}

type StepProps<T> = { s: T; onNext: () => void; label: string };

function Says({ s, host }: { s: ChooseStep | BuildStep; host: Mission["host"] }) {
  const [ko, setKo] = useState(false);
  return (
    <div className="flex items-start gap-3">
      <div className="shrink-0 text-center">
        <div className="text-4xl">{host?.emoji}</div>
        <div className="text-xs font-semibold text-slate-500">{host?.name}</div>
      </div>
      <div className="min-w-0 flex-1 rounded-2xl rounded-tl-none bg-slate-100 p-3">
        <div className="font-semibold text-slate-800">
          <English>{s.says.en}</English>
        </div>
        {ko && <div className="mt-1 text-sm text-slate-500">{s.says.ko}</div>}
        <div className="mt-2 flex gap-2 text-sm">
          <button onClick={() => speakEn(s.says.en)} className="rounded-full bg-white px-3 py-1 font-semibold text-accent shadow-sm hover:bg-slate-50">
            🔊 듣기
          </button>
          {s.says.ko && !ko && (
            <button onClick={() => setKo(true)} className="rounded-full bg-white px-3 py-1 font-semibold text-slate-600 shadow-sm hover:bg-slate-50">
              뜻 보기
            </button>
          )}
        </div>
        <ListenBar text={s.says.en} className="mt-2" />
      </div>
    </div>
  );
}

function Goal({ children }: { children: string }) {
  return <div className="font-bold text-slate-800">🎯 {children}</div>;
}

function Feedback({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <div role="status" className={`rounded-xl px-4 py-3 text-sm font-semibold ${ok ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>
      {children}
    </div>
  );
}

function NextButton({ onNext, label }: { onNext: () => void; label: string }) {
  return (
    <div className="flex justify-end">
      <Button variant="success" onClick={onNext}>
        {label}
      </Button>
    </div>
  );
}

function Choose({ s, host, onNext, label }: StepProps<ChooseStep> & { host: Mission["host"] }) {
  const options = useMemo(() => shuffle(s.options), [s]);
  const right = s.options[0].text;
  const [tried, setTried] = useState<string[]>([]);
  const picked = tried[tried.length - 1];
  const solved = picked === right;
  return (
    <div className="space-y-3">
      <Says s={s} host={host} />
      <Goal>{s.goal}</Goal>
      <div className="grid gap-2">
        {options.map((o) => {
          const used = tried.includes(o.text);
          return (
            <button
              key={o.text}
              disabled={solved || used}
              onClick={() => {
                setTried([...tried, o.text]);
                if (o.text === right && /^[A-Za-z]/.test(right)) speakEn(right);
              }}
              className={`rounded-xl border-2 px-4 py-3 text-left font-medium text-slate-800 transition ${
                !used ? "border-slate-200 bg-white enabled:hover:border-accent disabled:opacity-50" : o.text === right ? "border-emerald-400 bg-emerald-50" : "border-rose-200 bg-rose-50 opacity-70"
              }`}
            >
              {o.text}
            </button>
          );
        })}
      </div>
      {picked && <Feedback ok={solved}>{solved ? "⭕ 잘 통했어요!" : `${s.options.find((o) => o.text === picked)?.why} 다시 골라 보세요.`}</Feedback>}
      {solved && <NextButton onNext={onNext} label={label} />}
    </div>
  );
}

function Build({ s, host, onNext, label }: StepProps<BuildStep> & { host: Mission["host"] }) {
  const tiles = useMemo(() => shuffle([...s.answer, ...s.extra]), [s]);
  const [line, setLine] = useState<number[]>([]);
  const [result, setResult] = useState<"right" | "wrong" | null>(null);
  const solved = result === "right";
  const change = (next: number[]) => {
    setLine(next);
    setResult(null);
  };
  const check = () => {
    const said = line.map((i) => tiles[i]).join(" ");
    const ok = [s.answer, ...(s.also ?? [])].some((a) => a.join(" ") === said);
    setResult(ok ? "right" : "wrong");
    if (ok) speakEn(said);
  };
  return (
    <div className="space-y-3">
      <Says s={s} host={host} />
      <Goal>{s.goal}</Goal>
      <div className={`flex min-h-16 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-3 ${solved ? "border-emerald-400 bg-emerald-50" : "border-slate-300 bg-slate-50"}`}>
        {line.length === 0 && <span className="text-sm text-slate-500">아래 단어를 차례로 눌러 문장을 만드세요</span>}
        {line.map((i) => (
          <button
            key={i}
            disabled={solved}
            onClick={() => change(line.filter((x) => x !== i))}
            className="rounded-xl bg-accent px-3 py-2 font-semibold text-white"
            aria-label={`${tiles[i]} 빼기`}
          >
            {tiles[i]}
          </button>
        ))}
      </div>
      {!solved && (
        <div className="flex flex-wrap gap-2">
          {tiles.map((t, i) => (
            <button
              key={i}
              disabled={line.includes(i)}
              onClick={() => change([...line, i])}
              className="rounded-xl border-2 border-slate-200 bg-white px-3 py-2 font-semibold text-slate-800 enabled:hover:border-accent disabled:opacity-25"
            >
              {t}
            </button>
          ))}
        </div>
      )}
      {result && <Feedback ok={solved}>{solved ? "⭕ 완벽한 문장이에요!" : `조금 달라요. 힌트: ${s.hint}`}</Feedback>}
      {solved ? (
        <NextButton onNext={onNext} label={label} />
      ) : (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => change([])} disabled={!line.length}>
            비우기
          </Button>
          <Button onClick={check} disabled={!line.length}>
            말하기
          </Button>
        </div>
      )}
    </div>
  );
}

/** A value the way Python writes it. */
const show = (v: unknown): string =>
  Array.isArray(v)
    ? `[${v.map(show).join(", ")}]`
    : typeof v === "object" && v !== null
      ? `{${Object.entries(v).map(([k, x]) => `${show(k)}: ${show(x)}`).join(", ")}}`
      : JSON.stringify(v);

function Code({ s, onNext, label }: StepProps<CodeStep>) {
  const [code, setCode] = useState(s.starter);
  const area = useRef<HTMLTextAreaElement>(null);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(false);
  const [results, setResults] = useState<CaseResult[]>([]);
  const [ran, setRan] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    void warmupPyodide();
  }, []);

  const run = async () => {
    if (busy) return;
    setError(null);
    setResults([]);
    if (code.includes("___")) return setError("빈칸 ___ 을 지우고 알맞은 코드를 채워 주세요.");
    setBusy(true);
    setRan(code);
    const r = await runCases(code, s.cases);
    setBusy(false);
    setError(r.error);
    setResults(r.results);
    if (!r.error && r.results.every((x) => x.ok)) setSolved(true);
  };

  // the same mistake usually stops every case, so it is explained once
  const failed = results.find((r) => r.error)?.error;

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-bold text-slate-800">{s.title}</h3>
      <Goal>{s.story}</Goal>
      <div className="overflow-hidden rounded-2xl">
      <textarea
        ref={area}
        value={code}
        readOnly={solved}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            void run();
          } else if (e.key === "Tab" && !e.shiftKey && !solved) {
            e.preventDefault();
            const t = e.currentTarget;
            const at = t.selectionStart;
            setCode(code.slice(0, at) + "    " + code.slice(t.selectionEnd));
            requestAnimationFrame(() => (t.selectionStart = t.selectionEnd = at + 4));
          }
        }}
        aria-label="파이썬 코드"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        rows={Math.max(5, code.split("\n").length + 1)}
        className="block w-full resize-y bg-slate-900 p-4 font-mono text-base leading-6 text-emerald-200 outline-none focus:ring-2 focus:ring-inset focus:ring-emerald-400 pointer-fine:text-sm"
      />
      {!solved && <CodeKeys area={area} onChange={setCode} />}
      </div>
      {!solved && (
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={() => setHint(true)} disabled={hint}>
            💡 힌트
          </Button>
          <Button variant="ghost" onClick={() => setCode(s.starter)}>
            처음 코드로
          </Button>
          <Button variant="success" onClick={run} disabled={busy}>
            {busy ? "시험하는 중..." : "▶ 시험하기"}
          </Button>
        </div>
      )}
      {hint && !solved && <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">💡 {s.hint}</div>}
      {error && (
        <Feedback ok={false}>
          <span className="whitespace-pre-wrap">{error}</span>
        </Feedback>
      )}
      {failed && (
        <div className="overflow-hidden rounded-xl">
          <PyHint error={failed} code={ran} />
        </div>
      )}
      {results.length > 0 && (
        <ul className="space-y-2">
          {results.map((r, i) => (
            <li key={i} className={`rounded-xl px-4 py-2 text-sm ${r.ok ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
              <div className="font-mono font-semibold">
                {r.ok ? "✅" : "❌"}{" "}
                {Object.entries(s.cases[i].vars)
                  .map(([k, v]) => `${k} = ${show(v)}`)
                  .join(", ")}
              </div>
              {!r.ok && (
                <div className="mt-1 whitespace-pre-wrap">
                  {r.error ?? `내 출력: ${r.output.trim().replaceAll("\n", " / ") || "(없음)"}`}
                  {!r.error && `\n나와야 할 출력: ${s.cases[i].expect.replaceAll("\n", " / ")}`}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {solved && (
        <>
          <Feedback ok>🎉 {s.success}</Feedback>
          <NextButton onNext={onNext} label={label} />
        </>
      )}
    </div>
  );
}

/** Key points of the lesson this mission uses, for students who are stuck. Hidden if an admin removed the lesson. */
function Review({ lesson: ref }: { lesson: Mission["lesson"] }) {
  const course = useContent((s) => s.content.courses[ref.courseId]);
  const lesson = course?.lessons.find((l) => l.id === ref.id);
  if (!lesson?.keyPoints?.length) return null;
  return (
    <details className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
      <summary className="cursor-pointer font-semibold">
        📖 막히면 복습하기: {course.title} {lesson.title}
      </summary>
      <ul className="mt-2 list-inside list-disc space-y-1">
        {lesson.keyPoints.map((k) => (
          <li key={k}>{k}</li>
        ))}
      </ul>
    </details>
  );
}
