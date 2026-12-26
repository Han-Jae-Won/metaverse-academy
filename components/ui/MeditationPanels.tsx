"use client";

import { useEffect, useRef, useState } from "react";
import { bell, playAmbient, stopAmbient, type SoundId } from "@/lib/ambient";
import { streak, today, useStore } from "@/lib/store";
import { MindWalk } from "./MindWalk";
import { Button, Modal } from "./Modal";

const PATTERNS = [
  { id: "calm", name: "편안한 호흡", desc: "4초 들이쉬고 6초 내쉬기", steps: [["들이쉬기", 4], ["내쉬기", 6]] },
  { id: "box", name: "네모 호흡", desc: "4초씩 들이쉬고·멈추고·내쉬고·멈추기", steps: [["들이쉬기", 4], ["멈추기", 4], ["내쉬기", 4], ["멈추기", 4]] },
  { id: "478", name: "4-7-8 호흡", desc: "잠들기 전에 좋아요", steps: [["들이쉬기", 4], ["멈추기", 7], ["내쉬기", 8]] },
] as const;

const LENGTHS = [1, 3, 5];

function MeditationStats() {
  const m = useStore((s) => s.meditation);
  return (
    <div className="flex justify-center gap-4 rounded-2xl bg-violet-50 p-3 text-sm text-violet-900">
      <span>🔥 연속 {streak(m.days)}일</span>
      <span>🧘 모두 {m.minutes}분</span>
      <span>{m.days.includes(today()) ? "✅ 오늘 완료" : "오늘 아직"}</span>
    </div>
  );
}

export function BreathPanel() {
  const [pattern, setPattern] = useState<(typeof PATTERNS)[number]>(PATTERNS[0]);
  const [minutes, setMinutes] = useState(1);
  const [running, setRunning] = useState(false);
  const [t, setT] = useState(0); // seconds elapsed
  const log = useStore((s) => s.logMeditation);
  const start = useRef(0);

  useEffect(() => {
    if (!running) return;
    start.current = performance.now();
    bell(0, 0.15);
    let raf = 0;
    const tick = () => {
      const s = (performance.now() - start.current) / 1000;
      setT(s);
      if (s >= minutes * 60) {
        setRunning(false);
        bell(0, 0.25);
        log(minutes);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, minutes, log]);

  const cycle = pattern.steps.reduce((a, [, d]) => a + d, 0);
  let within = t % cycle;
  let label = "";
  let scale = 0.55;
  let left = 0;
  let prev = pattern.steps[pattern.steps.length - 1][0] as string;
  for (const [name, d] of pattern.steps) {
    if (within < d) {
      label = name;
      left = Math.ceil(d - within);
      const k = within / d;
      if (name === "들이쉬기") scale = 0.55 + 0.45 * k;
      else if (name === "내쉬기") scale = 1 - 0.45 * k;
      else scale = prev === "들이쉬기" ? 1 : 0.55; // hold where the last breath left off
      break;
    }
    prev = name;
    within -= d;
  }
  const remain = Math.max(0, minutes * 60 - t);

  return (
    <Modal title="🌬️ 호흡 명상실">
      <div className="space-y-4">
        <MeditationStats />
        {!running ? (
          <>
            <div className="grid gap-2 sm:grid-cols-3">
              {PATTERNS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPattern(p)}
                  className={`rounded-2xl border-2 p-3 text-left ${pattern.id === p.id ? "border-violet-400 bg-violet-50" : "border-slate-200"}`}
                >
                  <div className="font-bold text-slate-800">{p.name}</div>
                  <div className="text-xs text-slate-500">{p.desc}</div>
                </button>
              ))}
            </div>
            <div className="flex items-center justify-center gap-2">
              {LENGTHS.map((m) => (
                <button
                  key={m}
                  onClick={() => setMinutes(m)}
                  className={`rounded-full px-4 py-2 font-semibold ${minutes === m ? "bg-violet-500 text-white" : "bg-slate-100 text-slate-600"}`}
                >
                  {m}분
                </button>
              ))}
            </div>
            <div className="text-center">
              <Button
                onClick={() => {
                  setT(0);
                  setRunning(true);
                }}
              >
                ▶ 시작하기
              </Button>
              <p className="mt-2 text-xs text-slate-500">하루 한 번 끝까지 하면 코인 10개를 받아요.</p>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-4 py-2">
            <div className="relative flex h-64 w-64 items-center justify-center">
              <div
                className="absolute rounded-full bg-gradient-to-br from-violet-300 to-sky-300 shadow-[0_0_60px_rgba(167,139,250,0.7)]"
                style={{ width: "100%", height: "100%", transform: `scale(${scale})`, transition: "transform 0.12s linear" }}
              />
              <div className="relative text-center text-white drop-shadow">
                <div className="text-2xl font-extrabold">{label}</div>
                <div className="text-4xl font-black">{left}</div>
              </div>
            </div>
            <div className="text-slate-500">
              남은 시간 {Math.floor(remain / 60)}:{String(Math.floor(remain % 60)).padStart(2, "0")}
            </div>
            <Button variant="ghost" onClick={() => setRunning(false)}>
              그만하기
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

const SOUNDS: { id: SoundId; name: string; emoji: string }[] = [
  { id: "rain", name: "빗소리", emoji: "🌧️" },
  { id: "waves", name: "파도 소리", emoji: "🌊" },
  { id: "forest", name: "숲속 새소리", emoji: "🌲" },
  { id: "bowl", name: "싱잉볼", emoji: "🔔" },
  { id: "campfire", name: "모닥불 장작", emoji: "🔥" },
];

export function SoundPanel() {
  const [playing, setPlaying] = useState<SoundId | null>(null);
  const [minutes, setMinutes] = useState(3);
  const [left, setLeft] = useState(0);
  const log = useStore((s) => s.logMeditation);

  useEffect(() => () => stopAmbient(), []);
  useEffect(() => {
    if (!playing) return;
    const end = Date.now() + minutes * 60_000;
    setLeft(minutes * 60);
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        stopAmbient();
        bell(0, 0.25);
        setPlaying(null);
        log(minutes);
      }
    }, 500);
    return () => clearInterval(id);
  }, [playing, minutes, log]);

  return (
    <Modal title="🎐 소리 명상실">
      <div className="space-y-4">
        <MeditationStats />
        <p className="text-center text-slate-600">눈을 감고 소리에만 귀 기울여 보세요. 이어폰을 쓰면 더 좋아요.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SOUNDS.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                if (playing === s.id) {
                  stopAmbient();
                  setPlaying(null);
                } else {
                  playAmbient(s.id);
                  setPlaying(s.id);
                }
              }}
              className={`rounded-2xl border-2 p-4 text-center transition hover:scale-105 ${playing === s.id ? "border-sky-400 bg-sky-50" : "border-slate-200"}`}
            >
              <div className={`text-4xl ${playing === s.id ? "animate-pulse" : ""}`}>{s.emoji}</div>
              <div className="mt-1 font-bold text-slate-800">{s.name}</div>
              <div className="text-xs text-slate-500">{playing === s.id ? "■ 멈추기" : "▶ 듣기"}</div>
            </button>
          ))}
        </div>
        <div className="flex items-center justify-center gap-2">
          {LENGTHS.map((m) => (
            <button
              key={m}
              disabled={!!playing}
              onClick={() => setMinutes(m)}
              className={`rounded-full px-4 py-2 font-semibold disabled:opacity-50 ${minutes === m ? "bg-sky-500 text-white" : "bg-slate-100 text-slate-600"}`}
            >
              {m}분
            </button>
          ))}
        </div>
        {playing && (
          <p className="text-center text-slate-500">
            남은 시간 {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")} · 끝나면 종이 울려요
          </p>
        )}
      </div>
    </Modal>
  );
}

const PROMPTS = ["오늘 고마웠던 사람", "오늘 즐거웠던 순간", "나 자신에게 고마운 점"];

export function JournalPanel() {
  const [tab, setTab] = useState<"walk" | "journal">("walk");
  return (
    <Modal title="📝 감사 일기 정자">
      <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="tablist">
        {(
          [
            ["walk", "7일 마음 산책"],
            ["journal", "감사 일기"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-11 rounded-lg font-semibold transition ${tab === id ? "bg-white text-ink shadow-sm" : "text-slate-600 hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "walk" ? <MindWalk /> : <Journal />}
    </Modal>
  );
}

function Journal() {
  const journal = useStore((s) => s.journal);
  const add = useStore((s) => s.addJournal);
  const [items, setItems] = useState(["", "", ""]);
  const filled = items.map((x) => x.trim()).filter(Boolean);
  return (
    <div className="space-y-4">
      <p className="text-slate-600">오늘 고마운 일을 세 가지까지 적어 보세요. 이 기기에만 저장되고 다른 사람은 볼 수 없어요.</p>
      <div className="space-y-2">
        {items.map((v, i) => (
          <input
            key={i}
            value={v}
            maxLength={80}
            onChange={(e) => setItems(items.map((x, j) => (j === i ? e.target.value : x)))}
            placeholder={`${i + 1}. ${PROMPTS[i]}`}
            className="w-full rounded-xl border-2 border-slate-200 px-3 py-2 outline-none focus:border-amber-400"
          />
        ))}
      </div>
      <div className="text-center">
        <Button
          disabled={!filled.length}
          onClick={() => {
            add(filled);
            setItems(["", "", ""]);
          }}
        >
          💾 저장하기
        </Button>
        <p className="mt-1 text-xs text-slate-500">하루 첫 일기에 코인 5개</p>
      </div>
      {journal.length > 0 && (
        <div className="max-h-56 space-y-2 overflow-y-auto rounded-2xl bg-amber-50 p-3">
          {journal.slice(0, 14).map((j, k) => (
            <div key={k}>
              <div className="text-xs font-bold text-amber-800">{j.date}</div>
              <ul className="list-inside list-disc text-sm text-slate-700">
                {j.items.map((it, n) => (
                  <li key={n}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
