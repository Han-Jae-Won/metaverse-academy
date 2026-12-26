"use client";

import { useState } from "react";
import { goFishing } from "./FishLine";
import { teleportRequest } from "@/components/scene/Player";
import { endTrip, trip } from "@/components/scene/Trip";
import { speakEn } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { storyTarget, useStory } from "@/lib/story";
import {
  CHAPTERS,
  CHAPTER_REWARD,
  LIGHT_CHAPTER,
  STORY_BONUS,
  STORY_TITLE,
  storyNow,
  villagerOf,
  type Chapter,
  type Line,
  type Villager,
  type VillagerId,
} from "@/lib/storyChapters";
import { StepRunner } from "./FieldMission";
import { Button, Modal, ProgressBar } from "./Modal";
import { English, ListenBar } from "./Listen";

/** Jump to where the story goes on. For fishing the game opens right away, since that is what you came for. */
export function goStory() {
  const s = useStory.getState();
  const now = storyNow(s);
  const target = storyTarget(s);
  if (!now || !target) return;
  if (now.phase === "errand" && now.chapter.errand?.kind === "fish") return goFishing();
  if (trip.current) endTrip();
  useStore.getState().setPanel(null);
  teleportRequest.current = [...target.at];
}

/** The window you get by talking to a villager. */
export function VillagerPanel({ id }: { id: VillagerId }) {
  const v = villagerOf(id);
  // what they want from you is settled as you walk up; finishing a chapter must not swap the window under you
  const [now] = useState(() => storyNow(useStory.getState()));
  if (now?.chapter.giver === id) return <ChapterWindow c={now.chapter} from={now.phase} />;
  return (
    <Modal title={`${v.emoji} ${v.name}`}>
      <div className="space-y-4">
        <Says v={v} lines={[v.idle]} />
        {now ? (
          <Next />
        ) : (
          <div className="flex justify-end">
            <Button onClick={() => useStore.getState().setPanel("story")}>📖 이야기 다시 보기</Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

/** One chapter from hello to thank you. Replaying one from the book goes straight through the puzzles, without coins. */
function ChapterWindow({ c, from, onExit }: { c: Chapter; from: "talk" | "errand" | "return"; onExit?: () => void }) {
  const v = villagerOf(c.giver);
  const replay = !!onExit;
  const [stage, setStage] = useState<"open" | "steps" | "errand" | "close" | "end">(from === "talk" ? "open" : from === "errand" ? "errand" : "close");
  const [step, setStep] = useState(() => (replay ? 0 : (useStory.getState().at[c.id] ?? 0)));
  const story = useStory.getState();
  const leave = onExit ?? (() => useStore.getState().setPanel(null));

  const next = () => {
    const to = step + 1;
    if (to < c.steps.length) {
      setStep(to);
      if (!replay) story.setAt(c.id, to);
      return;
    }
    if (!replay) story.solve(c.id);
    // solving can also settle the errand, when there is nothing left to look for
    const settled = replay || !c.errand || useStory.getState().fetched.includes(c.id);
    setStage(settled ? "close" : "errand");
  };

  return (
    <Modal title={`${c.emoji} ${CHAPTERS.indexOf(c) + 1}장. ${c.title}`}>
      {stage === "open" && (
        <div className="space-y-4">
          <Says v={v} lines={c.opening} />
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-slate-500">
              {c.kind === "english" ? "💬 영어" : "🐍 파이썬"} 문제 {c.steps.length}개
            </span>
            <Button onClick={() => setStage("steps")}>{step > 0 ? "이어서 돕기" : "도와주기"}</Button>
          </div>
        </div>
      )}
      {stage === "steps" && (
        <StepRunner steps={c.steps} step={step} host={c.host ?? v} lessons={c.lessons} back={replay ? "← 이야기 책" : "← 나가기"} onBack={leave} onNext={next} endLabel="다 했어요" />
      )}
      {stage === "errand" && c.errand && (
        <div className="space-y-4">
          <Says v={v} lines={c.errand.ask} />
          <div className="rounded-2xl bg-accent/10 p-4 font-bold text-ink">🎯 {c.errand.todo}</div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={leave}>
              걸어갈래요
            </Button>
            <Button onClick={goStory}>{c.errand.go}</Button>
          </div>
        </div>
      )}
      {stage === "close" && (
        <div className="space-y-4">
          <Says v={v} lines={c.closing} />
          <div className="flex justify-end">
            <Button
              variant="success"
              onClick={() => {
                if (replay) return leave();
                story.finish(c.id);
                setStage("end");
              }}
            >
              {replay ? "이야기 책으로" : `고마워요! 코인 ${CHAPTER_REWARD}개 받기`}
            </Button>
          </div>
        </div>
      )}
      {stage === "end" && <End c={c} />}
    </Modal>
  );
}

function End({ c }: { c: Chapter }) {
  const last = c === CHAPTERS[CHAPTERS.length - 1];
  return (
    <div className="space-y-4">
      <div className="space-y-2 py-2 text-center">
        <div className="text-6xl">{last ? "🏆" : c.id === LIGHT_CHAPTER ? "🎆" : "📖"}</div>
        <div className="text-2xl font-extrabold text-ink">{last ? `"${STORY_TITLE}" 이야기 끝!` : `${CHAPTERS.indexOf(c) + 1}장을 마쳤어요!`}</div>
        {last && <p className="break-keep text-slate-700">노라 선장의 모자와 보너스 코인 {STORY_BONUS}개를 받았어요. 모자는 상점에서 쓸 수 있어요. 이미 있다면 모자값만큼 코인으로 받아요.</p>}
        {c.id === LIGHT_CHAPTER && <p className="break-keep text-slate-700">등대가 켜졌어요! 이제 밤마다 불빛이 바다를 비춰요.</p>}
      </div>
      {last ? (
        <div className="flex justify-end">
          <Button onClick={() => useStore.getState().setPanel(null)}>마을로</Button>
        </div>
      ) : (
        <Next />
      )}
    </div>
  );
}

/** What to do now, with a way to jump there. */
function Next() {
  const target = useStory((s) => storyTarget(s)?.todo);
  const now = useStory((s) => storyNow(s)?.chapter.title);
  if (!target) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-accent/10 p-4">
      <div className="min-w-0">
        <div className="text-xs font-bold text-accent">다음 할 일 · {now}</div>
        <div className="font-bold text-ink">{target}</div>
      </div>
      <Button onClick={goStory}>찾아가기</Button>
    </div>
  );
}

function Says({ v, lines }: { v: Villager; lines: Line[] }) {
  const [ko, setKo] = useState(false);
  const english = lines.filter((l) => l.en);
  return (
    <div className="flex items-start gap-3">
      <div className="w-14 shrink-0 text-center">
        <div className="text-4xl">{v.emoji}</div>
        <div className="mt-1 break-keep text-xs font-semibold text-slate-500">{v.name}</div>
      </div>
      <div className="min-w-0 flex-1 space-y-2 break-keep rounded-2xl rounded-tl-none bg-slate-100 p-4 text-slate-800">
        {lines.map((l) => (
          <div key={l.ko}>
            <p className={l.en ? "font-semibold" : ""}>{l.en ? <English>{l.en}</English> : l.ko}</p>
            {l.en && ko && <p className="text-sm text-slate-600">{l.ko}</p>}
          </div>
        ))}
        {english.length > 0 && (
          <div className="flex gap-2 pt-1 text-sm">
            <button onClick={() => speakEn(english.map((l) => l.en).join(" "))} className="min-h-9 rounded-full bg-white px-3 font-semibold text-accent shadow-sm hover:bg-slate-50 pointer-coarse:min-h-10">
              🔊 듣기
            </button>
            {!ko && (
              <button onClick={() => setKo(true)} className="min-h-9 rounded-full bg-white px-3 font-semibold text-slate-600 shadow-sm hover:bg-slate-50 pointer-coarse:min-h-10">
                뜻 보기
              </button>
            )}
          </div>
        )}
        {english.length > 0 && <ListenBar text={english.map((l) => l.en).join(" ")} />}
      </div>
    </div>
  );
}

/** The story book: every chapter, where you are, and finished ones to play again. */
export function StoryBookPanel() {
  const done = useStory((s) => s.done);
  const now = useStory((s) => storyNow(s)?.chapter.id);
  const [open, setOpen] = useState<Chapter | null>(null);
  if (open) return <ChapterWindow key={open.id} c={open} from="talk" onExit={() => setOpen(null)} />;
  return (
    <Modal title={`📖 마을 이야기: ${STORY_TITLE}`}>
      <div className="space-y-4">
        <p className="break-keep text-slate-600">폭풍이 지나간 뒤 등대가 꺼지고 말았어요. 마을 주민들을 영어와 파이썬으로 도와 바다에 다시 불을 밝혀 주세요.</p>
        <div className="flex items-center gap-3">
          <ProgressBar value={done.length / CHAPTERS.length} />
          <span className="shrink-0 text-sm font-bold text-slate-500">
            {done.length} / {CHAPTERS.length}
          </span>
        </div>
        <Next />
        <ol className="space-y-2">
          {CHAPTERS.map((c, i) => {
            const finished = done.includes(c.id);
            const reached = finished || c.id === now;
            return (
              <li key={c.id} className={`flex min-h-14 items-center gap-3 rounded-2xl border px-4 py-2 ${c.id === now ? "border-accent" : "border-slate-200"}`}>
                <span className={`text-2xl ${reached ? "" : "opacity-30 grayscale"}`}>{reached ? c.emoji : "🔒"}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-slate-500">
                    {i + 1}장 · {c.kind === "english" ? "영어" : "파이썬"}
                  </span>
                  <span className="block font-bold text-ink">{reached ? c.title : "아직 몰라요"}</span>
                </span>
                {finished && (
                  <Button variant="ghost" className="shrink-0 !px-3 text-sm" onClick={() => setOpen(c)}>
                    다시 풀기
                  </Button>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </Modal>
  );
}
