"use client";

import { useState } from "react";
import { teleportRequest } from "@/components/scene/Player";
import { TRACK_REWARD, TRACK_COMPLETE_REWARD, TRACKS_A_DAY, BABIES, CARE_STEPS, HATCH_COMPLETE_REWARD, HATCH_REWARD, careSteps, eggOf, printOf, tracksOf, type Baby, type Print } from "@/lib/dinoNest";
import { tracksToday, useDino } from "@/lib/dinoPlay";
import { dinoOf, type DinoId } from "@/lib/dinosaurs";
import { speakEn } from "@/lib/speech";
import { today, useStore } from "@/lib/store";
import { English, ListenBar, PhraseList } from "./Listen";
import { Button, Modal, ProgressBar } from "./Modal";

// ── hatchery ─────────────────────────────────────────────────────────────
function Egg({ baby, crack, className = "" }: { baby: Baby; crack: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 120" className={className} aria-hidden>
      <ellipse cx="50" cy="108" rx="42" ry="10" fill="#8a6a3e" />
      <path d="M50 8C28 8 16 46 16 70a34 34 0 0 0 68 0C84 46 72 8 50 8Z" fill={baby.shell} />
      {[[36, 40, 6], [62, 34, 5], [70, 62, 7], [44, 66, 5], [32, 78, 6], [58, 86, 6]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill={baby.spots} opacity="0.55" />
      ))}
      {crack > 0 && <path d="M50 12l-6 14 10 8-8 12" fill="none" stroke="#4b3a24" strokeWidth="2.6" />}
      {crack > 1 && <path d="M46 46l12 6-6 12 14 6M46 46l-14 4-4 10" fill="none" stroke="#4b3a24" strokeWidth="2.6" />}
      <path d="M8 104c10-10 74-10 84 0-8 14-76 14-84 0Z" fill="#a57f49" />
    </svg>
  );
}

/** Hatch today's egg by listening to what it needs, and look back at the babies. */
export function HatcheryPanel() {
  const babies = useDino((s) => s.babies);
  const hatchDay = useDino((s) => s.hatchDay);
  const hatch = useDino((s) => s.hatch);
  const setPanel = useStore((s) => s.setPanel);
  const [baby] = useState(() => eggOf(today(), useDino.getState().babies));
  const [steps] = useState(() => careSteps(Date.now() % 1e6));
  const [at, setAt] = useState(-1);
  const [said, setSaid] = useState("");
  const [born, setBorn] = useState<{ coins: number; first: boolean; allDone: boolean } | null>(null);
  const doneToday = !born && hatchDay === today();
  const step = at >= 0 && at < CARE_STEPS ? steps[at] : null;

  const pick = (en: string) => {
    if (!step) return;
    if (en !== step.care.en) {
      setSaid("다시 들어 볼까요? 다른 것이 필요해요.");
      speakEn(step.care.en, 0.8);
      return;
    }
    setSaid(step.care.done);
    const next = at + 1;
    setAt(next);
    if (next < CARE_STEPS) speakEn(steps[next].care.en, 0.9);
    else {
      setBorn(hatch(baby.id));
      speakEn(baby.sentence.en, 0.9);
    }
  };

  return (
    <Modal title="🥚 공룡 알 부화장">
      <div className="space-y-4">
        {born ? (
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-center">
            <div className="text-6xl">{baby.emoji}</div>
            <div className="mt-2 text-lg font-extrabold text-ink">{baby.name}가 태어났어요!</div>
            <div className="text-sm font-bold text-amber-800">
              <English>{baby.en}</English>
            </div>
            <p className="mt-1 text-sm font-bold text-emerald-700">
              +{born.coins} 코인{born.allDone ? " · 아기 공룡 모두 만나기 완성!" : ""}
            </p>
            <p className="mt-3 break-keep text-left text-sm text-slate-700">{baby.fact}</p>
            <div className="mt-3 text-left">
              <PhraseList items={[baby.sentence]} />
            </div>
          </div>
        ) : doneToday ? (
          <p className="break-keep rounded-2xl bg-amber-50 p-4 text-sm text-slate-700">
            오늘의 알은 이미 깨어났어요. 울타리 안에서 뛰노는 아기 공룡을 구경해 보세요. <b>내일 새 알</b>이 와요.
          </p>
        ) : (
          <div className="rounded-2xl bg-amber-50/80 p-4">
            <div className="flex items-center gap-4 max-sm:gap-3">
              <Egg baby={baby} crack={Math.max(0, at)} className="h-36 w-28 shrink-0 max-sm:h-24 max-sm:w-20" />
              <div className="w-full min-w-0">
                {step ? (
                  <>
                    <div className="mb-1 flex justify-between text-xs font-bold text-amber-900">
                      <span>알 돌보기</span>
                      <span>
                        {at + 1} / {CARE_STEPS}
                      </span>
                    </div>
                    <ProgressBar value={at / CARE_STEPS} color="bg-amber-600" />
                    <p className="mt-3 text-lg font-extrabold text-ink">
                      <English>{step.care.en}</English>
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Button variant="ghost" onClick={() => speakEn(step.care.en, 0.9)}>
                        🔊 듣기
                      </Button>
                    </div>
                    <ListenBar text={step.care.en} className="mt-2" />
                  </>
                ) : (
                  <>
                    <p className="break-keep text-sm text-slate-700">
                      영어로 들리는 말대로 알을 {CARE_STEPS}번 돌봐 주면 아기 공룡이 태어나요. 어떤 공룡일까요?
                    </p>
                    <Button
                      className="mt-3"
                      onClick={() => {
                        setAt(0);
                        speakEn(steps[0].care.en, 0.9);
                      }}
                    >
                      알 돌보기 시작
                    </Button>
                    <p className="mt-2 text-xs text-slate-500">하루에 알 하나 · 태어나면 +{HATCH_REWARD} 코인</p>
                  </>
                )}
              </div>
            </div>
            {step && (
              <div className="mt-4 grid grid-cols-3 gap-2">
                {step.choices.map((c) => (
                  <button
                    key={c.en}
                    onClick={() => pick(c.en)}
                    className="min-h-20 rounded-2xl border-2 border-slate-200 bg-white p-2 text-sm font-bold text-slate-700 transition hover:border-amber-400 active:scale-95"
                  >
                    <span className="block text-3xl">{c.emoji}</span>
                    {c.label}
                  </button>
                ))}
              </div>
            )}
            <p role="status" className="mt-3 min-h-5 text-center text-sm font-semibold text-amber-900">
              {said}
            </p>
          </div>
        )}

        <div className="rounded-2xl bg-slate-50 p-3.5">
          <div className="mb-2 flex flex-wrap justify-between gap-x-3 text-xs font-bold text-slate-700">
            <span>
              내 아기 공룡 ({babies.length} / {BABIES.length})
            </span>
            <span>모두 만나면 +{HATCH_COMPLETE_REWARD}</span>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {BABIES.map((b) => {
              const has = babies.includes(b.id);
              return (
                <button
                  key={b.id}
                  disabled={!has}
                  onClick={() => speakEn(b.en, 0.85)}
                  className={`rounded-xl border p-2 text-center text-xs ${has ? "border-amber-200 bg-white font-bold text-slate-800" : "border-slate-200 bg-slate-100 text-slate-500"}`}
                >
                  <span className="block text-2xl">{has ? b.emoji : "🥚"}</span>
                  {has ? b.name.replace("아기 ", "") : "아직 알이에요"}
                </button>
              );
            })}
          </div>
        </div>

        <Button variant="ghost" onClick={() => setPanel("dinobook")}>
          🦕 공룡 도감 보기
        </Button>
      </div>
    </Modal>
  );
}

// ── footprints ───────────────────────────────────────────────────────────
function PrintShape({ print, className = "" }: { print: Print; className?: string }) {
  return (
    <svg viewBox="-1.25 -1.35 2.5 2.4" className={className} role="img" aria-label={print.clue}>
      {print.dents.map((d, i) => (
        <ellipse key={i} rx={d.rx} ry={d.ry} transform={`translate(${d.x} ${-d.y}) rotate(${(-(d.turn ?? 0) * 180) / Math.PI})`} fill="#3f2d1a" />
      ))}
    </svg>
  );
}

/** Whose footprints are these? One window for each set on the ground. */
export function TrackPanel({ index }: { index: number }) {
  const [day] = useState(() => today());
  const track = tracksOf(day)[index];
  const got = useDino((s) => tracksToday(s, day));
  const solveTrack = useDino((s) => s.solveTrack);
  const setPanel = useStore((s) => s.setPanel);
  const [wrong, setWrong] = useState<DinoId[]>([]);
  const [coins, setCoins] = useState(0);
  if (!track) return null;
  const print = printOf(track.maker);
  const maker = dinoOf(track.maker)!;
  const solved = got.includes(index);
  const next = tracksOf(day).findIndex((_, i) => !got.includes(i));

  const pick = (id: DinoId) => {
    if (id !== track.maker) return setWrong((w) => [...w, id]);
    setCoins(solveTrack(index));
    speakEn(`This footprint belongs to ${maker.en}.`, 0.9);
  };

  return (
    <Modal title="🐾 누구 발자국일까?">
      <div className="space-y-4">
        <div className="flex items-center gap-4 rounded-2xl bg-[#c9a877] p-4">
          <PrintShape print={print} className="h-32 w-32 shrink-0 short:h-24 short:w-24" />
          <p className="break-keep text-sm font-bold text-[#3b2a17]">{print.clue}</p>
        </div>
        {solved ? (
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4">
            <div className="text-lg font-extrabold text-ink">
              {maker.emoji} {maker.name} 발자국이에요!
            </div>
            {coins > 0 && <p className="text-sm font-bold text-emerald-700">+{coins} 코인</p>}
            <p className="mb-3 mt-2 break-keep text-sm text-slate-700">{print.why}</p>
            <PhraseList items={[{ en: `This footprint belongs to ${maker.en}.`, ko: `이 발자국은 ${maker.name}의 것이에요.` }]} />
          </div>
        ) : (
          <div className="space-y-2">
            {track.choices.map((id) => {
              const d = dinoOf(id)!;
              const miss = wrong.includes(id);
              return (
                <button
                  key={id}
                  disabled={miss}
                  onClick={() => pick(id)}
                  className={`flex min-h-12 w-full items-center justify-between rounded-xl border-2 px-4 py-2 text-left font-bold transition ${
                    miss ? "border-rose-200 bg-rose-50 text-rose-900" : "border-slate-200 bg-white text-slate-800 hover:border-amber-400"
                  }`}
                >
                  <span>
                    {d.emoji} {d.name}
                  </span>
                  {miss && <span className="text-sm">아니에요</span>}
                </button>
              );
            })}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-slate-700">
            오늘 찾은 발자국 {got.length} / {TRACKS_A_DAY}
            <span className="block text-xs font-medium text-slate-500">
              하나에 +{TRACK_REWARD}, 모두 찾으면 +{TRACK_COMPLETE_REWARD}
            </span>
          </span>
          {solved && next >= 0 && (
            <Button
              onClick={() => {
                setPanel(null);
                teleportRequest.current = [...tracksOf(day)[next].at];
              }}
            >
              🐾 다음 발자국으로
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
