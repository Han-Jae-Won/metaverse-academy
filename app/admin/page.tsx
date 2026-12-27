"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { COURSE_IDS, DEFAULT_CONTENT, normalizeContent, validateContent, type Content } from "@/lib/content";
import { ReportsTab } from "@/components/ui/ReportsTab";
import { courseKind, courseLanguage, type Course, type CourseId, type Lesson, type QuizQuestion } from "@/lib/courses";
import { SetupCheck } from "./SetupCheck";

type Mutator = (fn: (draft: Content) => void) => void;
type Tab = "settings" | "reports" | CourseId;

const PW_KEY = "ma-admin-pw";

export default function AdminPage() {
  const [pw, setPw] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [draft, setDraft] = useState<Content | null>(null);
  const [saved, setSaved] = useState<string>("");
  const [tab, setTab] = useState<Tab>("settings");
  const [status, setStatus] = useState<{ kind: "ok" | "err"; msg: string; list?: string[] } | null>(null);
  const [busy, setBusy] = useState(false);

  const login = useCallback(async (password: string) => {
    setLoginError(null);
    const r = await fetch("/api/admin/check", { method: "POST", headers: { "x-admin-password": password } });
    if (r.ok) {
      sessionStorage.setItem(PW_KEY, password);
      setPw(password);
    } else {
      sessionStorage.removeItem(PW_KEY);
      setLoginError(r.status === 503 ? "서버에 관리자 비밀번호(ADMIN_PASSWORD)가 설정되지 않았어요." : "비밀번호가 맞지 않아요.");
    }
  }, []);

  useEffect(() => {
    const saved = sessionStorage.getItem(PW_KEY);
    if (saved) void login(saved);
  }, [login]);

  const reload = useCallback(async () => {
    const r = await fetch("/api/content", { cache: "no-store" });
    const c = normalizeContent(r.ok ? await r.json() : null);
    setDraft(c);
    setSaved(JSON.stringify(c));
  }, []);

  useEffect(() => {
    if (pw) void reload();
  }, [pw, reload]);

  const dirty = !!draft && JSON.stringify(draft) !== saved;
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const mutate: Mutator = (fn) =>
    setDraft((d) => {
      if (!d) return d;
      const n = structuredClone(d);
      fn(n);
      return n;
    });

  const save = async () => {
    if (!draft || !pw) return;
    const errors = validateContent(draft);
    if (errors.length) {
      setStatus({ kind: "err", msg: "저장하기 전에 고칠 곳이 있어요.", list: errors });
      return;
    }
    setBusy(true);
    try {
      const r = await fetch("/api/content", {
        method: "PUT",
        headers: { "content-type": "application/json", "x-admin-password": pw },
        body: JSON.stringify(draft),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        setStatus({ kind: "ok", msg: "저장했어요. 학생들이 캠퍼스에 다시 들어오면 바로 반영돼요." });
        await reload();
      } else setStatus({ kind: "err", msg: "저장하지 못했어요.", list: j.errors ?? [j.error ?? `오류 ${r.status}`] });
    } finally {
      setBusy(false);
    }
  };

  const resetToDefault = async () => {
    if (!pw || !window.confirm("저장된 수정 내용을 모두 지우고 처음 제공된 강의로 되돌릴까요?")) return;
    setBusy(true);
    await fetch("/api/content", { method: "DELETE", headers: { "x-admin-password": pw } });
    await reload();
    setBusy(false);
    setStatus({ kind: "ok", msg: "기본 강의로 되돌렸어요." });
  };

  if (!pw) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-slate-100 p-4">
        <form
          className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-xl"
          onSubmit={(e) => {
            e.preventDefault();
            void login(input);
          }}
        >
          <div className="text-center text-5xl">🔐</div>
          <h1 className="mt-2 text-center text-2xl font-extrabold text-slate-800">메타버스 학원 관리자</h1>
          <input
            type="password"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="관리자 비밀번호"
            className="mt-6 w-full rounded-xl border-2 border-slate-200 px-4 py-3 outline-none focus:border-sky-400"
            autoFocus
          />
          {loginError && <p className="mt-2 text-sm text-rose-600">{loginError}</p>}
          <button className="mt-4 w-full rounded-xl bg-slate-800 py-3 font-bold text-white hover:bg-slate-900">들어가기</button>
        </form>
      </main>
    );
  }

  if (!draft) return <main className="p-10 text-center text-slate-500">불러오는 중...</main>;

  return (
    <main className="min-h-dvh bg-slate-100 pb-24">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-3">
          <h1 className="text-lg font-extrabold text-slate-800">🏫 학원 관리자</h1>
          <nav className="flex flex-wrap gap-1">
            {(["settings", "reports", ...COURSE_IDS] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === t ? "bg-slate-800 text-white" : "text-slate-600 hover:bg-slate-100"}`}
              >
                {t === "settings" ? "⚙️ 운영 설정" : t === "reports" ? "🚨 채팅 신고" : `${draft.courses[t].emoji} ${draft.courses[t].title}`}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-slate-500">
              {dirty ? "● 저장 안 된 변경" : draft.updatedAt ? `마지막 저장 ${new Date(draft.updatedAt).toLocaleString("ko-KR")}` : "기본 강의 사용 중"}
            </span>
            <a href="/campus" target="_blank" className="rounded-lg px-3 py-1.5 text-sm font-semibold text-sky-700 hover:bg-sky-50">
              캠퍼스 열기 ↗
            </a>
            <button
              onClick={save}
              disabled={!dirty || busy}
              className="rounded-lg bg-emerald-500 px-4 py-1.5 text-sm font-bold text-white hover:bg-emerald-600 disabled:opacity-40"
            >
              {busy ? "저장 중..." : "저장"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-4 px-4 pt-4">
        {status && (
          <div className={`rounded-2xl p-4 text-sm ${status.kind === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>
            <div className="flex justify-between">
              <b>{status.msg}</b>
              <button onClick={() => setStatus(null)}>✕</button>
            </div>
            {status.list && (
              <ul className="mt-2 list-inside list-disc">
                {status.list.slice(0, 20).map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === "settings" ? (
          <>
            <SetupCheck pw={pw} />
            <SettingsEditor draft={draft} mutate={mutate} onReset={resetToDefault} />
          </>
        ) : tab === "reports" ? (
          <ReportsTab password={pw} />
        ) : (
          <CourseEditor key={tab} id={tab} course={draft.courses[tab]} mutate={mutate} />
        )}
      </div>
    </main>
  );
}

/* ---------------- shared bits ---------------- */

function Card({ title, children, right }: { title: React.ReactNode; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-bold text-slate-800">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-700">{label}</span>
      {hint && <span className="ml-2 text-xs text-slate-400">{hint}</span>}
      <div className="mt-1">{children}</div>
    </label>
  );
}

const inputCls = "w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-400";
const monoCls = `${inputCls} font-mono`;

function SmallBtn({ onClick, children, danger, disabled }: { onClick: () => void; children: React.ReactNode; danger?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-md px-2 py-1 text-xs font-semibold disabled:opacity-30 ${danger ? "text-rose-600 hover:bg-rose-50" : "text-slate-600 hover:bg-slate-100"}`}
    >
      {children}
    </button>
  );
}

function move<T>(arr: T[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
}

function newId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

/* ---------------- settings ---------------- */

function SettingsEditor({ draft, mutate, onReset }: { draft: Content; mutate: Mutator; onReset: () => void }) {
  const s = draft.settings;
  const num = (v: string) => (v === "" ? 0 : Number(v));
  const totalLessons = COURSE_IDS.reduce((n, id) => n + draft.courses[id].lessons.length, 0);
  return (
    <>
      <Card title="이수 기준">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="강의 통과 기준" hint="퀴즈 정답 수">
            <input type="number" min={0} className={inputCls} value={s.lessonPassCount} onChange={(e) => mutate((d) => void (d.settings.lessonPassCount = num(e.target.value)))} />
          </Field>
          <Field label="기말 합격 점수" hint="100점 만점">
            <input
              type="number"
              min={1}
              max={100}
              className={inputCls}
              value={Math.round(s.finalPassRatio * 100)}
              onChange={(e) => mutate((d) => void (d.settings.finalPassRatio = num(e.target.value) / 100))}
            />
          </Field>
          <Field label="기말 출제 문항 수" hint="0이면 전체">
            <input type="number" min={0} className={inputCls} value={s.finalQuestionCount} onChange={(e) => mutate((d) => void (d.settings.finalQuestionCount = num(e.target.value)))} />
          </Field>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          기말 시험은 문제 은행에서 정한 수만큼 무작위로 뽑아 내요. 문제 은행이 출제 수보다 적으면 있는 문제만 내요. 강의 퀴즈가 통과 기준보다 적은 강의는 퀴즈를 모두 맞혀야 통과돼요.
        </p>
      </Card>
      <Card title="코인 보상">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="강의 1개 완료">
            <input type="number" min={0} className={inputCls} value={s.lessonReward} onChange={(e) => mutate((d) => void (d.settings.lessonReward = num(e.target.value)))} />
          </Field>
          <Field label="과정 수료">
            <input type="number" min={0} className={inputCls} value={s.courseReward} onChange={(e) => mutate((d) => void (d.settings.courseReward = num(e.target.value)))} />
          </Field>
        </div>
      </Card>
      <Card title="현황">
        <ul className="space-y-1 text-sm text-slate-600">
          {COURSE_IDS.map((id) => (
            <li key={id}>
              {draft.courses[id].emoji} {draft.courses[id].title}: 강의 {draft.courses[id].lessons.length}개, 강의 퀴즈{" "}
              {draft.courses[id].lessons.reduce((n, l) => n + l.quiz.length, 0)}문제, 기말 문제 은행 {draft.courses[id].finalExam.length}문제
            </li>
          ))}
          <li>전체 강의 {totalLessons}개</li>
        </ul>
        <p className="mt-3 text-xs text-slate-500">강의를 지우면 그 강의를 이미 들은 학생의 진도율도 다시 계산돼요. 이미 받은 수료증은 그대로 남아요.</p>
      </Card>
      <Card title="되돌리기">
        <div className="flex items-center justify-between gap-3 text-sm text-slate-600">
          <span>저장된 수정 내용을 지우고 처음 제공된 강의({COURSE_IDS.reduce((n, id) => n + DEFAULT_CONTENT.courses[id].lessons.length, 0)}강)로 돌아가요.</span>
          <button onClick={onReset} className="shrink-0 rounded-lg border border-rose-200 px-3 py-1.5 font-semibold text-rose-600 hover:bg-rose-50">
            기본값으로
          </button>
        </div>
      </Card>
    </>
  );
}

/* ---------------- course ---------------- */

function CourseEditor({ id, course, mutate }: { id: CourseId; course: Course; mutate: Mutator }) {
  const [open, setOpen] = useState<string | null>(null);
  const prefix = { english: "en", "english-talk": "et", "english-grammar": "eg", "english-toeic": "to", python: "py", "python-play": "pp", algorithm: "al", sql: "sq" }[id];
  const kind = courseKind(id);
  const at = (fn: (c: Course) => void) => mutate((d) => fn(d.courses[id]));

  return (
    <>
      <Card title="과정 정보">
        <div className="grid gap-3 sm:grid-cols-[1fr_90px]">
          <Field label="과정 이름">
            <input className={inputCls} value={course.title} onChange={(e) => at((c) => void (c.title = e.target.value))} />
          </Field>
          <Field label="아이콘">
            <input className={inputCls} value={course.emoji} onChange={(e) => at((c) => void (c.emoji = e.target.value))} />
          </Field>
        </div>
        <div className="mt-3">
          <Field label="소개">
            <input className={inputCls} value={course.description} onChange={(e) => at((c) => void (c.description = e.target.value))} />
          </Field>
        </div>
      </Card>

      <Card
        title={`강의 (${course.lessons.length}개)`}
        right={
          <button
            type="button"
            onClick={() => {
              const lid = newId(prefix);
              at((c) =>
                c.lessons.push({
                  id: lid,
                  title: `${c.lessons.length + 1}강. 새 강의`,
                  body: ["여기에 설명을 적어 주세요."],
                  ...(kind === "python" ? { code: courseLanguage(id) === "sql" ? "SELECT * FROM animals;" : 'print("안녕하세요")' } : { examples: [] }),
                  quiz: [{ q: "새 문제", choices: ["보기 1", "보기 2", "보기 3"], answer: 0 }],
                }),
              );
              setOpen(lid);
            }}
            className="rounded-lg bg-sky-500 px-3 py-1.5 text-sm font-bold text-white hover:bg-sky-600"
          >
            + 강의 추가
          </button>
        }
      >
        <ol className="space-y-2">
          {course.lessons.map((l, i) => (
            <li key={l.id} className="rounded-xl border border-slate-200">
              <div className="flex items-center gap-2 px-3 py-2">
                <button type="button" className="flex-1 text-left font-semibold text-slate-700" onClick={() => setOpen(open === l.id ? null : l.id)}>
                  {open === l.id ? "▾" : "▸"} {l.title}
                  <span className="ml-2 text-xs font-normal text-slate-400">퀴즈 {l.quiz.length}문제{l.practice ? " · 실습 있음" : ""}</span>
                </button>
                <SmallBtn onClick={() => at((c) => move(c.lessons, i, -1))} disabled={i === 0}>
                  ▲
                </SmallBtn>
                <SmallBtn onClick={() => at((c) => move(c.lessons, i, 1))} disabled={i === course.lessons.length - 1}>
                  ▼
                </SmallBtn>
                <SmallBtn
                  onClick={() =>
                    at((c) => {
                      const copy = structuredClone(c.lessons[i]);
                      copy.id = newId(prefix);
                      copy.title += " (복사)";
                      c.lessons.splice(i + 1, 0, copy);
                    })
                  }
                >
                  복제
                </SmallBtn>
                <SmallBtn danger onClick={() => window.confirm(`"${l.title}" 강의를 지울까요?`) && at((c) => void c.lessons.splice(i, 1))}>
                  삭제
                </SmallBtn>
              </div>
              {open === l.id && (
                <div className="border-t border-slate-100 p-4">
                  <LessonEditor courseId={id} lesson={l} update={(fn) => at((c) => fn(c.lessons[i]))} />
                </div>
              )}
            </li>
          ))}
        </ol>
      </Card>

      <Card title={`기말 시험 문제 은행 (${course.finalExam.length}문제)`}>
        <QuestionList english={kind === "english"} questions={course.finalExam} update={(fn) => at((c) => fn(c.finalExam))} />
      </Card>
    </>
  );
}

function LessonEditor({ courseId, lesson, update }: { courseId: CourseId; lesson: Lesson; update: (fn: (l: Lesson) => void) => void }) {
  const [examplesText, setExamplesText] = useState(() => (lesson.examples ?? []).map((e) => `${e.en} | ${e.ko}`).join("\n"));
  const [bodyText, setBodyText] = useState(() => lesson.body.join("\n\n"));
  const [pointsText, setPointsText] = useState(() => (lesson.keyPoints ?? []).join("\n"));

  return (
    <div className="space-y-4">
      <Field label="제목">
        <input className={inputCls} value={lesson.title} onChange={(e) => update((l) => void (l.title = e.target.value))} />
      </Field>
      <Field label="설명" hint="빈 줄로 문단을 나눠요">
        <textarea
          rows={6}
          className={inputCls}
          value={bodyText}
          onChange={(e) => {
            setBodyText(e.target.value);
            const paras = e.target.value
              .split(/\n\s*\n/)
              .map((p) => p.trim())
              .filter(Boolean);
            update((l) => void (l.body = paras));
          }}
        />
      </Field>
      <Field label="핵심 정리" hint="한 줄에 하나씩. 비우면 숨겨져요">
        <textarea
          rows={3}
          className={inputCls}
          value={pointsText}
          onChange={(e) => {
            setPointsText(e.target.value);
            const pts = e.target.value
              .split("\n")
              .map((p) => p.trim())
              .filter(Boolean);
            update((l) => void (l.keyPoints = pts.length ? pts : undefined));
          }}
        />
      </Field>
      {(courseKind(courseId) === "english" || lesson.examples) && (
        <Field label="예문" hint="한 줄에 하나씩: English | 한국어 뜻">
          <textarea
            rows={4}
            className={monoCls}
            value={examplesText}
            onChange={(e) => {
              setExamplesText(e.target.value);
              const ex = e.target.value
                .split("\n")
                .map((line) => line.split("|"))
                .filter((p) => p[0]?.trim())
                .map(([en, ...ko]) => ({ en: en.trim(), ko: ko.join("|").trim() }));
              update((l) => void (l.examples = ex));
            }}
          />
        </Field>
      )}
      {(courseKind(courseId) === "python" || lesson.code !== undefined) && (
        <Field label="예제 코드" hint="학생이 실행해 볼 수 있어요. 비우면 숨겨져요">
          <textarea
            rows={5}
            className={monoCls}
            value={lesson.code ?? ""}
            onChange={(e) => update((l) => void (l.code = e.target.value || undefined))}
          />
        </Field>
      )}
      {courseKind(courseId) === "python" && (
        <div className="rounded-xl bg-slate-50 p-3">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={!!lesson.practice}
              onChange={(e) =>
                update((l) => void (l.practice = e.target.checked ? { task: "과제 설명", starter: "", expectedOutput: "" } : undefined))
              }
            />
            실습 과제 (출력 결과 자동 채점)
          </label>
          {lesson.practice && (
            <div className="mt-3 space-y-3">
              <Field label="과제 설명">
                <input className={inputCls} value={lesson.practice.task} onChange={(e) => update((l) => void (l.practice!.task = e.target.value))} />
              </Field>
              <Field label="시작 코드">
                <textarea rows={4} className={monoCls} value={lesson.practice.starter} onChange={(e) => update((l) => void (l.practice!.starter = e.target.value))} />
              </Field>
              <Field label="기대 출력" hint={courseLanguage(courseId) === "sql" ? "마지막 표의 줄이에요. 값 사이에는 | 를 써요. 예: 콩이 | 5" : "줄 앞뒤 공백은 무시하고 비교해요"}>
                <textarea
                  rows={2}
                  className={monoCls}
                  value={lesson.practice.expectedOutput}
                  onChange={(e) => update((l) => void (l.practice!.expectedOutput = e.target.value))}
                />
              </Field>
            </div>
          )}
        </div>
      )}
      <div>
        <div className="mb-2 text-sm font-semibold text-slate-700">강의 퀴즈</div>
        <QuestionList english={courseKind(courseId) === "english"} questions={lesson.quiz} update={(fn) => update((l) => fn(l.quiz))} />
      </div>
    </div>
  );
}

function QuestionList({ english, questions, update }: { english: boolean; questions: QuizQuestion[]; update: (fn: (qs: QuizQuestion[]) => void) => void }) {
  const uid = useId();
  return (
    <div className="space-y-3">
      {questions.map((q, i) => (
        <div key={i} className="rounded-xl border border-slate-200 p-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-400">{i + 1}.</span>
            <input className={inputCls} value={q.q} placeholder="문제" onChange={(e) => update((qs) => void (qs[i].q = e.target.value))} />
            <SmallBtn onClick={() => update((qs) => move(qs, i, -1))} disabled={i === 0}>
              ▲
            </SmallBtn>
            <SmallBtn onClick={() => update((qs) => move(qs, i, 1))} disabled={i === questions.length - 1}>
              ▼
            </SmallBtn>
            <SmallBtn danger onClick={() => update((qs) => void qs.splice(i, 1))}>
              삭제
            </SmallBtn>
          </div>
          <div className="mt-2 space-y-1.5 pl-6">
            {english && (
              <div className="grid gap-1.5 sm:grid-cols-2">
                <textarea
                  rows={2}
                  className={`${inputCls} text-xs`}
                  value={q.listen ?? ""}
                  placeholder={"들려줄 영어 (선택). 대화는 줄마다 W: 또는 M:"}
                  onChange={(e) => update((qs) => void (qs[i].listen = e.target.value || undefined))}
                />
                <textarea
                  rows={2}
                  className={`${inputCls} text-xs`}
                  value={q.passage ?? ""}
                  placeholder="읽을 영어 지문 (선택)"
                  onChange={(e) => update((qs) => void (qs[i].passage = e.target.value || undefined))}
                />
              </div>
            )}
            {q.choices.map((c, ci) => (
              <div key={ci} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`${uid}-${i}`}
                  checked={q.answer === ci}
                  onChange={() => update((qs) => void (qs[i].answer = ci))}
                  title="정답으로 표시"
                />
                <input
                  className={`${inputCls} ${q.answer === ci ? "border-emerald-400 bg-emerald-50" : ""}`}
                  value={c}
                  onChange={(e) => update((qs) => void (qs[i].choices[ci] = e.target.value))}
                />
                <SmallBtn
                  danger
                  disabled={q.choices.length <= 2}
                  onClick={() =>
                    update((qs) => {
                      qs[i].choices.splice(ci, 1);
                      if (qs[i].answer >= qs[i].choices.length) qs[i].answer = 0;
                      else if (qs[i].answer > ci) qs[i].answer -= 1;
                    })
                  }
                >
                  ✕
                </SmallBtn>
              </div>
            ))}
            <div className="flex items-center gap-2">
              <SmallBtn onClick={() => update((qs) => void qs[i].choices.push(""))} disabled={q.choices.length >= 6}>
                + 보기
              </SmallBtn>
              <input
                className={`${inputCls} text-xs`}
                value={q.explain ?? ""}
                placeholder="해설 (선택)"
                onChange={(e) => update((qs) => void (qs[i].explain = e.target.value || undefined))}
              />
            </div>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => update((qs) => void qs.push({ q: "", choices: ["", "", ""], answer: 0 }))}
        className="w-full rounded-xl border-2 border-dashed border-slate-200 py-2 text-sm font-semibold text-slate-500 hover:border-sky-300 hover:text-sky-600"
      >
        + 문제 추가
      </button>
    </div>
  );
}
