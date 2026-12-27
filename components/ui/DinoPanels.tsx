"use client";

import { useState } from "react";
import { rideToDino } from "@/components/scene/Trip";
import { teleportRequest } from "@/components/scene/Player";
import { BABIES, TRACKS_A_DAY, tracksOf } from "@/lib/dinoNest";
import { paidDigsToday, tracksToday, useDino } from "@/lib/dinoPlay";
import {
  DIG_COLS,
  DINOSAURS,
  DINO_COMPLETE_REWARD,
  DINO_REWARD,
  FOSSILS,
  FOSSIL_COMPLETE_REWARD,
  FOSSIL_FIRST_BONUS,
  FOSSIL_REWARD,
  NEST_ENTRY,
  PAID_FOSSIL_DIGS,
  applyDigTool,
  createDigBoard,
  dinoOf,
  isDigComplete,
  type DigBoard,
  type DigTool,
  type Dinosaur,
  type FossilId,
} from "@/lib/dinosaurs";
import { myPos } from "@/lib/multiplayer";
import { speakEn } from "@/lib/speech";
import { today, useStore } from "@/lib/store";
import { zoneAt } from "@/lib/world/map";
import { English, ListenBar, PhraseList } from "./Listen";
import { Button, Modal, ProgressBar } from "./Modal";

/** Observation deck panel for a realistic dinosaur on Dinosaur Island. */
export function DinoPanel({ id }: { id: string }) {
  const d = dinoOf(id);
  const met = useDino((s) => s.met.includes(id as Dinosaur["id"]));
  const quizzed = useDino((s) => s.quizzed.includes(id as Dinosaur["id"]));
  const meetDino = useDino((s) => s.meetDino);
  const passDinoQuiz = useDino((s) => s.passDinoQuiz);
  const setPanel = useStore((s) => s.setPanel);
  const [choice, setChoice] = useState<number | null>(null);

  if (!d) return null;
  const right = choice === d.quiz.answer;

  return (
    <Modal title={`${d.emoji} ${d.name}`}>
      <div className="space-y-4">
        <div className="rounded-2xl bg-stone-900 p-4 text-stone-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-lg font-extrabold text-amber-300">
                <English>{d.en}</English>
              </div>
              <div className="text-xs italic text-stone-400">{d.latin}</div>
            </div>
            <button
              onClick={() => speakEn(d.en, 0.85)}
              className="min-h-10 rounded-xl bg-amber-400 px-3.5 py-1.5 text-sm font-bold text-stone-950 hover:bg-amber-300"
            >
              🔊 영어 이름 듣기
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-semibold">
            <span className="rounded-full bg-stone-800 px-2.5 py-1 text-amber-200">🕰️ {d.era}</span>
            <span className="rounded-full bg-stone-800 px-2.5 py-1 text-emerald-300">🍃 식성: {d.diet}</span>
            <span className="rounded-full bg-stone-800 px-2.5 py-1 text-sky-200">📏 {d.size}</span>
          </div>
          <ListenBar text={d.en} className="mt-3" />
        </div>

        <div>
          <h3 className="mb-1.5 font-bold text-ink">🔬 고생물학 관찰 기록</h3>
          <ul className="list-inside list-disc space-y-1.5 text-sm text-slate-700">
            {d.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-amber-50/80 p-4">
          <h3 className="mb-2 font-bold text-amber-950">공룡 영어 표현 (🔊 눌러서 듣기)</h3>
          <PhraseList items={d.sentences} />
        </div>

        <div className="rounded-2xl border border-slate-200 p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-bold text-ink">🦖 탐사 확인 퀴즈</h3>
            {(quizzed || right) && <span className="text-xs font-bold text-emerald-700">✅ 정답 확인</span>}
          </div>
          <p className="mb-2.5 text-sm font-semibold text-slate-800">{d.quiz.q}</p>
          <div className="space-y-1.5">
            {d.quiz.choices.map((c, i) => {
              const picked = choice === i;
              const ok = i === d.quiz.answer;
              return (
                <button
                  key={c}
                  onClick={() => {
                    setChoice(i);
                    if (ok) passDinoQuiz(d.id);
                  }}
                  className={`flex min-h-10 w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm font-semibold transition ${
                    picked
                      ? ok
                        ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                        : "border-rose-300 bg-rose-50 text-rose-900"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span>{c}</span>
                  {picked && <span>{ok ? "⭕" : "다시 골라 봐요"}</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setPanel("dinobook")}>
              🦕 공룡 도감
            </Button>
            <Button variant="ghost" onClick={() => setPanel("fossil")}>
              🦴 화석 발굴터
            </Button>
          </div>
          {met ? (
            <span className="font-bold text-emerald-700">📖 도감 등록 완료</span>
          ) : (
            <Button variant="success" onClick={() => meetDino(d.id)}>
              📖 도감에 기록하기 (+{DINO_REWARD})
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}

/** Complete Dinosaur Island Field Guide (every species + quick visit). */
export function DinoBookPanel() {
  const met = useDino((s) => s.met);
  const quizzed = useDino((s) => s.quizzed);
  const fossils = useDino((s) => s.fossils);
  const babies = useDino((s) => s.babies);
  const tracks = useDino((s) => tracksToday(s));
  const setPanel = useStore((s) => s.setPanel);
  const [selected, setSelected] = useState<string | null>(() => DINOSAURS.find((d) => met.includes(d.id))?.en ?? null);
  const onDinoIsland = zoneAt(myPos.x, myPos.z).id === "dino";

  const visitDino = (d: Dinosaur) => {
    setPanel(null);
    if (onDinoIsland) {
      teleportRequest.current = [...d.view];
    } else {
      rideToDino();
    }
  };

  const go = (spot: [number, number]) => {
    setPanel(null);
    if (onDinoIsland) teleportRequest.current = [...spot];
    else rideToDino();
  };
  const nextTrack = tracksOf(today()).find((_, i) => !tracks.includes(i));

  return (
    <Modal title="🦕 공룡섬 탐사 도감">
      <p className="mb-3 text-sm text-slate-600">
        공룡섬 전망대에서 살아 움직이는 공룡 {DINOSAURS.length}종을 관찰하고 영어 이름을 들어 봐요. 모두 기록하면 보너스 코인{" "}
        <b>{DINO_COMPLETE_REWARD}개</b>!
      </p>
      <div className="mb-4 rounded-2xl bg-slate-50 p-3.5">
        <div className="mb-1 flex justify-between text-sm font-bold text-slate-700">
          <span>관찰한 공룡</span>
          <span>
            {met.length} / {DINOSAURS.length} {met.length === DINOSAURS.length && "🏆"}
          </span>
        </div>
        <ProgressBar value={met.length / DINOSAURS.length} color="bg-amber-600" />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
          <span>🔬 퀴즈 통과 {quizzed.length} / {DINOSAURS.length}</span>
          <span>🦴 발굴한 화석 {fossils.length} / {FOSSILS.length}</span>
        </div>
      </div>

      <div className="mb-4 grid gap-2 sm:grid-cols-2">
        <button onClick={() => go(NEST_ENTRY)} className="flex min-h-14 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-left hover:bg-slate-50">
          <span className="text-2xl">🥚</span>
          <span className="text-sm font-bold text-ink">
            알 부화장으로 가기
            <span className="block text-xs font-medium text-slate-600">
              아기 공룡 {babies.length} / {BABIES.length} · 하루에 알 하나
            </span>
          </span>
        </button>
        <button
          disabled={!nextTrack}
          onClick={() => nextTrack && go(nextTrack.at)}
          className="flex min-h-14 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-left enabled:hover:bg-slate-50"
        >
          <span className="text-2xl">🐾</span>
          <span className="text-sm font-bold text-ink">
            {nextTrack ? "발자국 찾으러 가기" : "오늘 발자국을 다 찾았어요"}
            <span className="block text-xs font-medium text-slate-600">
              오늘 {tracks.length} / {TRACKS_A_DAY}
            </span>
          </span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {DINOSAURS.map((d) => {
          const has = met.includes(d.id);
          return (
            <div
              key={d.id}
              className={`flex flex-col justify-between rounded-2xl border-2 p-3 transition ${
                has ? "border-amber-200 bg-amber-50/60" : "border-slate-200 bg-slate-50"
              }`}
            >
              <button
                onClick={() => {
                  if (!has) return visitDino(d);
                  setSelected(d.en);
                  speakEn(d.en, 0.85);
                }}
                className="text-left"
              >
                <div className="flex items-center justify-between">
                  <span className={`text-3xl ${has ? "" : "opacity-30 grayscale"}`}>{d.emoji}</span>
                  {quizzed.includes(d.id) && <span className="text-xs font-bold text-emerald-700">✅</span>}
                </div>
                <div className="mt-1.5 font-extrabold text-slate-800">{has ? d.name : "???"}</div>
                <div className="text-xs font-semibold text-amber-800">
                  {has ? (
                    <>
                      🔊 <English>{d.en}</English>
                    </>
                  ) : (
                    d.diet + " · 미발견"
                  )}
                </div>
              </button>
              <button
                onClick={() => (has && onDinoIsland ? setPanel(`dino:${d.id}`) : visitDino(d))}
                className="mt-2 min-h-9 rounded-xl bg-white px-2.5 py-1 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-100"
              >
                {onDinoIsland ? (has ? "자세히 · 이동" : "전망대로 이동") : "🦖 공룡섬 가기"}
              </button>
            </div>
          );
        })}
      </div>

      {selected && <ListenBar text={selected} className="mt-3" />}

      <div className="mt-4 flex flex-wrap justify-between gap-2">
        <Button variant="ghost" onClick={() => setPanel("fossil")}>
          🦴 화석 발굴터 열기
        </Button>
        {!onDinoIsland && (
          <Button
            variant="primary"
            onClick={() => {
              setPanel(null);
              rideToDino();
            }}
          >
            🦖 지금 공룡섬으로 출발
          </Button>
        )}
      </div>
    </Modal>
  );
}

function pickNextFossil(found: FossilId[], current?: FossilId): FossilId {
  const unfound = FOSSILS.filter((f) => !found.includes(f.id) && f.id !== current);
  if (unfound.length > 0) return unfound[Math.floor(Math.random() * unfound.length)].id;
  const others = FOSSILS.filter((f) => f.id !== current);
  return others[Math.floor(Math.random() * others.length)].id;
}

/** Interactive 5x4 sandstone fossil excavation quarry + 6-specimen fossil display. */
export function FossilPanel() {
  const fossils = useDino((s) => s.fossils);
  const digDay = useDino((s) => s.digDay);
  const recordFossil = useDino((s) => s.recordFossil);
  const setPanel = useStore((s) => s.setPanel);
  const paid = paidDigsToday({ digDay });

  const [tool, setTool] = useState<DigTool>("chisel");
  const [seed, setSeed] = useState(1);
  const [board, setBoard] = useState<DigBoard>(() => createDigBoard(pickNextFossil(useDino.getState().fossils), Date.now()));
  const [rewardMsg, setRewardMsg] = useState<string | null>(null);

  const spec = FOSSILS.find((f) => f.id === board.fossilId) ?? FOSSILS[0];
  const done = isDigComplete(board);
  const exposedCount = board.hasFossil.filter((b, i) => b && board.layers[i] === 0).length;
  const totalBone = board.hasFossil.filter(Boolean).length;

  const tapCell = (idx: number) => {
    if (done) return;
    const next = applyDigTool(board, idx, tool);
    setBoard(next);
    if (!done && isDigComplete(next)) {
      const res = recordFossil(next.fossilId);
      speakEn(spec.en, 0.85);
      setRewardMsg(
        res.allDone
          ? `🏛️ 화석 6종을 모두 발굴했어요! +${res.coins} 코인`
          : res.coins > 0
            ? `🦴 발굴 완료! +${res.coins} 코인${res.first ? ` (첫 발견 +${FOSSIL_FIRST_BONUS} 포함)` : ""}`
            : "🦴 발굴 완료! (오늘 코인 보상은 모두 받았어요)",
      );
    }
  };

  const nextSlab = () => {
    const nextId = pickNextFossil(useDino.getState().fossils, board.fossilId);
    const nextSeed = seed + 1;
    setSeed(nextSeed);
    setBoard(createDigBoard(nextId, Date.now() + nextSeed * 97));
    setTool("chisel");
    setRewardMsg(null);
  };

  return (
    <Modal title="🦴 공룡섬 화석 발굴터">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
          <span>
            <b>⛏️ 정</b>으로 단단한 바위를 깨고, <b>🖌️ 발굴 붓</b>으로 모래를 털어 화석을 꺼내요.
          </span>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
            {paid < PAID_FOSSIL_DIGS
              ? `오늘 보상 발굴 ${PAID_FOSSIL_DIGS - paid}번 남음 (+${FOSSIL_REWARD})`
              : "오늘 코인은 다 받았어요"}
          </span>
        </div>

        <div className="flex gap-2" role="radiogroup" aria-label="발굴 도구">
          <button
            role="radio"
            aria-checked={tool === "chisel"}
            onClick={() => setTool("chisel")}
            className={`min-h-11 flex-1 rounded-2xl border-2 px-3 py-2 text-sm font-extrabold transition ${
              tool === "chisel" ? "border-amber-600 bg-amber-50 text-amber-950" : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            ⛏️ 정 · 망치 <span className="block text-[11px] font-medium">십자 모양으로 단단한 암석 깨기</span>
          </button>
          <button
            role="radio"
            aria-checked={tool === "brush"}
            onClick={() => setTool("brush")}
            className={`min-h-11 flex-1 rounded-2xl border-2 px-3 py-2 text-sm font-extrabold transition ${
              tool === "brush" ? "border-amber-600 bg-amber-50 text-amber-950" : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            🖌️ 발굴 붓 <span className="block text-[11px] font-medium">모래층을 털어 화석 드러내기</span>
          </button>
        </div>

        <div className="rounded-2xl bg-stone-800 p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs font-bold text-stone-300">
            <span>🪨 중생대 퇴적암 지층 ({exposedCount} / {totalBone} 드러남)</span>
            <span>손질 {board.moves}번</span>
          </div>
          <div
            className="grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(${DIG_COLS}, minmax(0, 1fr))` }}
          >
            {board.layers.map((layer, idx) => {
              const bone = board.hasFossil[idx];
              return (
                <button
                  key={idx}
                  onClick={() => tapCell(idx)}
                  disabled={done}
                  aria-label={`지층 ${idx + 1}번 칸`}
                  className={`flex h-14 items-center justify-center rounded-xl border-2 text-xl font-extrabold transition active:scale-95 ${
                    layer === 2
                      ? "border-stone-600 bg-stone-700 text-stone-400 hover:bg-stone-600"
                      : layer === 1
                        ? "border-amber-700/50 bg-amber-200/90 text-amber-900 hover:bg-amber-200"
                        : bone
                          ? "border-amber-400 bg-amber-50 text-amber-950 shadow-inner"
                          : "border-stone-700/60 bg-stone-900/70 text-stone-600"
                  }`}
                >
                  {layer === 2 ? "🪨" : layer === 1 ? (bone ? "✨" : "🏜️") : bone ? spec.emoji : "·"}
                </button>
              );
            })}
          </div>
        </div>

        {done && (
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-base font-extrabold text-ink">
                  {spec.emoji} {spec.name}
                </div>
                <div className="text-xs font-bold text-amber-800">
                  <English>{spec.en}</English> · {spec.era}
                </div>
              </div>
              <Button variant="primary" onClick={nextSlab}>
                🪨 다음 지층 발굴하기
              </Button>
            </div>
            {rewardMsg && <p className="mt-1.5 text-xs font-bold text-emerald-700">{rewardMsg}</p>}
            <p className="mt-2 text-sm text-slate-700">{spec.note}</p>
            <div className="mt-3">
              <PhraseList items={[spec.sentence]} />
            </div>
          </div>
        )}

        <div className="rounded-2xl bg-slate-50 p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-700">
            <span>🏛️ 내 화석 전시관 ({fossils.length} / {FOSSILS.length})</span>
            <span>6종 완성 보너스 +{FOSSIL_COMPLETE_REWARD}</span>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {FOSSILS.map((f) => {
              const has = fossils.includes(f.id);
              return (
                <button
                  key={f.id}
                  onClick={() => has && speakEn(f.en, 0.85)}
                  className={`rounded-xl border p-2 text-center text-xs transition ${
                    has ? "border-amber-200 bg-white font-bold text-slate-800" : "border-slate-200 bg-slate-100 text-slate-400"
                  }`}
                >
                  <div className={`text-2xl ${has ? "" : "opacity-25 grayscale"}`}>{f.emoji}</div>
                  <div className="mt-1 truncate">{has ? f.name.replace(" 화석", "") : "???"}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-between">
          <Button variant="ghost" onClick={() => setPanel("dinobook")}>
            🦕 공룡 도감 보기
          </Button>
          {!done && (
            <Button variant="ghost" onClick={nextSlab}>
              🔄 다른 암석 고르기
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
