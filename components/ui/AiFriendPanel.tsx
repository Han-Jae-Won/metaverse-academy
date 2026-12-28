"use client";

import { useEffect, useRef, useState } from "react";
import {
  DAILY_TURNS,
  FRIEND_NAME,
  LEVELS,
  MAX_HISTORY,
  MAX_INPUT,
  SCENARIOS,
  type FriendReply,
  type FriendResponse,
  type LevelId,
  type Scenario,
} from "@/lib/ai-friend";
import { speakEn, stopSpeaking } from "@/lib/speech";
import { today, useStore } from "@/lib/store";
import { Button, Modal } from "./Modal";

type Line = { id: number; from: "me"; text: string } | ({ id: number; from: "friend"; text: string } & Omit<FriendReply, "reply">);

const KEY = "metaverse-academy-ai-friend-v1";
const REWARD_AT = 5;
const REWARD = 10;

type Saved = { agreed: boolean; day: string; turns: number };

/** Only a counter is kept. The conversation itself is gone when the window closes. */
function load(): Saved {
  let s: Partial<Saved> = {};
  try {
    s = JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {}
  const same = s.day === today();
  return { agreed: !!s.agreed, day: today(), turns: same ? (s.turns ?? 0) : 0 };
}
function save(s: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

export function AiFriendPanel() {
  const [saved, setSaved] = useState(load);
  const [level, setLevel] = useState<LevelId>("easy");
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const update = (s: Saved) => {
    save(s);
    setSaved(s);
  };

  useEffect(() => stopSpeaking, []);

  if (!saved.agreed) return <Agreement onAgree={() => update({ ...saved, agreed: true })} />;
  if (scenario) {
    return (
      <Chat
        key={scenario.id}
        scenario={scenario}
        level={level}
        left={DAILY_TURNS - saved.turns}
        onTurn={() => {
          const s = load();
          update({ ...s, turns: s.turns + 1 });
          if (s.turns + 1 === REWARD_AT) useStore.getState().addCoins(REWARD, `${FRIEND_NAME}와 영어로 대화했어요!`);
        }}
        onBack={() => setScenario(null)}
      />
    );
  }

  return (
    <Modal title={`🤖 AI 친구 ${FRIEND_NAME}`}>
      <p className="mb-3 text-slate-600">
        어디서 이야기할까요? 한국어로 써도 영어 표현을 알려 줘요. 하루에 {REWARD_AT}번 이야기하면 코인 {REWARD}개를 받아요.
      </p>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="난이도">
        {LEVELS.map((l) => (
          <button
            key={l.id}
            onClick={() => setLevel(l.id)}
            aria-pressed={level === l.id}
            className={`min-h-11 rounded-full px-4 text-sm font-bold ${level === l.id ? "bg-ink text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
          >
            {l.label}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            onClick={() => setScenario(s)}
            className="flex items-center gap-3 rounded-2xl border-2 border-slate-100 p-4 text-left font-bold text-slate-800 hover:border-accent hover:bg-accent/5"
          >
            <span className="text-3xl">{s.emoji}</span>
            {s.title}
          </button>
        ))}
      </div>
    </Modal>
  );
}

function Agreement({ onAgree }: { onAgree: () => void }) {
  return (
    <Modal title={`🤖 AI 친구 ${FRIEND_NAME}를 만나기 전에`}>
      <ul className="space-y-3 text-slate-700">
        <li>
          🤖 <b>{FRIEND_NAME}는 사람이 아니라 AI예요.</b> 틀린 말을 할 때도 있어요.
        </li>
        <li>
          🔒 <b>이름, 학교, 주소, 전화번호는 쓰지 마세요.</b> 비밀번호나 사진 이야기도 하지 않아요.
        </li>
        <li>📨 쓴 글은 답을 만들기 위해 해외 AI 회사(Vercel, Anthropic)로 보내져요. 닉네임은 보내지 않고, 학원 사이트에는 대화를 저장하지 않아요.</li>
        <li>
          👨‍👩‍👧 <b>만 14세 미만이면 보호자와 함께 읽고 시작해 주세요.</b>
        </li>
      </ul>
      <div className="mt-6 flex justify-end">
        <Button onClick={onAgree}>읽었어요, 시작할게요</Button>
      </div>
    </Modal>
  );
}

function Chat({ scenario, level, left, onTurn, onBack }: { scenario: Scenario; level: LevelId; left: number; onTurn: () => void; onBack: () => void }) {
  const [lines, setLines] = useState<Line[]>([
    { id: 0, from: "friend", text: scenario.opener, ko: scenario.openerKo, fixed: "", tip: "", ideas: [] },
  ]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [care, setCare] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    const box = list.current;
    if (!box) return;
    // a long answer is shown from its first line, not from its end
    const answer = box.querySelector<HTMLElement>("[data-friend]:last-child");
    box.scrollTo({ top: answer ? answer.offsetTop - 12 : box.scrollHeight, behavior: "smooth" });
  }, [lines, busy, notice, care]);

  const last = lines[lines.length - 1];
  const ideas = !busy && last.from === "friend" ? last.ideas : [];

  const send = async (raw: string) => {
    const msg = raw.trim();
    if (!msg || busy || left <= 0) return;
    setBusy(true);
    setNotice(null);
    setCare(false);
    setText("");
    const before = lines;
    const id = last.id + 1;
    setLines([...before, { id, from: "me", text: msg }]);
    let res: FriendResponse;
    try {
      abort.current = new AbortController();
      const r = await fetch("/api/ai-friend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abort.current.signal,
        // The opener is already known to the server.
        body: JSON.stringify({ scenario: scenario.id, level, text: msg, history: before.slice(1).slice(-MAX_HISTORY).map((l) => ({ from: l.from, text: l.text })) }),
      });
      res = (await r.json()) as FriendResponse;
    } catch {
      if (abort.current?.signal.aborted) return;
      res = { kind: "error", message: "인터넷 연결을 확인하고 다시 보내 주세요." };
    }
    setBusy(false);
    if (res.kind === "reply") {
      const { reply, ...rest } = res.reply;
      setLines([...before, { id, from: "me", text: msg }, { id: id + 1, from: "friend", text: reply, ...rest }]);
      onTurn();
      speakEn(reply);
    } else {
      // Take the message back out, so it isn't sent again as part of the history.
      setLines(before);
      if (res.kind === "care") setCare(true);
      else {
        setNotice(res.message);
        setText(msg);
      }
    }
    input.current?.focus();
  };

  return (
    <Modal title={`${scenario.emoji} ${scenario.title}`}>
      {/* As tall as the window allows: only the talk scrolls, so the place to write never leaves the screen. */}
      <div className="flex h-[calc(min(90dvh,100dvh-var(--kb,0px)-var(--vt,0px)-0.5rem)-6.5rem)] max-h-[40rem] flex-col short:h-[calc(100dvh-var(--kb,0px)-var(--vt,0px)-5.5rem)]">
        <div className="mb-2 flex items-center justify-between gap-2 text-[13px] text-slate-600">
          <button onClick={onBack} className="min-h-10 whitespace-nowrap rounded-full bg-slate-100 px-3.5 font-semibold text-slate-700 hover:bg-slate-200">
            ← 다른 상황
          </button>
          <span className="text-right">AI와 대화 중 · 오늘 {Math.max(0, left)}번 남음</span>
        </div>
        <div ref={list} aria-live="polite" className="relative min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain rounded-2xl bg-slate-100 p-3">
          {lines.map((l, i) =>
            l.from === "me" ? (
              <div key={l.id} className="ml-auto w-fit max-w-[80%]">
                <p className="mb-1 pr-1 text-right text-[13px] font-semibold text-slate-600">나</p>
                <p className="rounded-2xl rounded-tr-sm bg-accent px-4 py-2.5 leading-relaxed text-white [overflow-wrap:anywhere]">{l.text}</p>
              </div>
            ) : (
              <FriendBubble key={l.id} line={l} said={i > 0 ? lines[i - 1].text : ""} />
            ),
          )}
          {busy && <div className="w-fit animate-pulse rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-2.5 text-slate-600">{FRIEND_NAME}가 생각하고 있어요...</div>}
          {notice && <div role="alert" className="rounded-2xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">{notice}</div>}
          {care && <Care />}
        </div>
        {ideas.length > 0 && (
          <div className="mt-2 flex shrink-0 gap-2 overflow-x-auto pb-1">
            {ideas.map((idea) => (
              <button key={idea} onClick={() => setText(idea)} className="min-h-10 shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-3.5 text-sm font-semibold text-ink hover:bg-slate-200">
                💡 {idea}
              </button>
            ))}
          </div>
        )}
        {left > 0 ? (
          <form
            className="mt-2 flex shrink-0 gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void send(text);
            }}
          >
            <input
              ref={input}
              value={text}
              maxLength={MAX_INPUT}
              onChange={(e) => setText(e.target.value)}
              aria-label="보낼 말"
              placeholder="영어나 한국어로 써 보세요"
              className="min-w-0 flex-1 min-h-12 rounded-xl border-2 border-slate-300 px-3 text-base outline-none focus:border-accent"
            />
            <button disabled={busy || !text.trim()} className="min-h-12 shrink-0 rounded-xl bg-accent px-4 font-bold text-white enabled:hover:brightness-110 disabled:bg-slate-200 disabled:text-slate-600">
              보내기
            </button>
          </form>
        ) : (
          <p className="mt-3 rounded-2xl bg-emerald-50 p-3 text-center font-semibold text-emerald-900">오늘은 충분히 이야기했어요! 내일 또 만나요 👋</p>
        )}
      </div>
    </Modal>
  );
}

function FriendBubble({ line, said }: { line: Extract<Line, { from: "friend" }>; said: string }) {
  const [ko, setKo] = useState(false);
  const [hidden, setHidden] = useState(false);
  if (hidden) return <div className="text-[13px] text-slate-600">숨긴 답이에요.</div>;
  return (
    <div data-friend className="max-w-[85%]">
      <p className="mb-1 pl-1 text-[13px] font-semibold text-slate-600">{FRIEND_NAME}</p>
      {line.fixed && line.fixed !== said && (
        <div className="mb-2 rounded-2xl bg-emerald-100 px-4 py-2.5 text-[15px] leading-relaxed text-emerald-950">
          ✏️ <b>{line.fixed}</b>
          {line.tip && <div className="mt-0.5">{line.tip}</div>}
        </div>
      )}
      <div className="w-fit rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-2.5 leading-relaxed text-ink [overflow-wrap:anywhere]">
        {line.text}
        {ko && <div className="mt-2 break-keep border-t border-slate-200 pt-2 text-[15px] text-slate-700">{line.ko}</div>}
      </div>
      <div className="mt-1 flex gap-1 text-[13px] font-semibold text-slate-700">
        <button onClick={() => speakEn(line.text)} className="min-h-10 whitespace-nowrap rounded-full px-2 hover:bg-slate-200">
          🔊 듣기
        </button>
        <button onClick={() => setKo(!ko)} aria-expanded={ko} className="min-h-10 whitespace-nowrap rounded-full px-2 hover:bg-slate-200">
          {ko ? "뜻 접기" : "뜻 보기"}
        </button>
        <button onClick={() => setHidden(true)} className="min-h-10 whitespace-nowrap rounded-full px-2 hover:bg-slate-200">
          🙈 숨기기
        </button>
      </div>
    </div>
  );
}

/** Shown instead of an AI answer when a student may be in distress. */
function Care() {
  return (
    <div role="alert" className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-950">
      <p className="font-bold">많이 힘들었겠어요. 이야기해 줘서 고마워요. 💗</p>
      <p className="mt-1">저는 AI라서 충분히 도와주지 못해요. 지금 믿을 수 있는 어른에게 말하거나, 아래로 연락해 주세요. 24시간 언제든 괜찮아요.</p>
      <div className="mt-2 flex flex-wrap gap-2 font-bold">
        <a href="tel:1388" className="rounded-full bg-white px-3 py-1.5 shadow-sm">📞 청소년 상담 1388</a>
        <a href="tel:109" className="rounded-full bg-white px-3 py-1.5 shadow-sm">📞 자살예방 상담 109</a>
        <a href="tel:112" className="rounded-full bg-white px-3 py-1.5 shadow-sm">🚨 지금 위험하면 112</a>
      </div>
    </div>
  );
}
