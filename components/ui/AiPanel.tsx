"use client";

import { useState, type ComponentType } from "react";
import { ArrowLeft, Check, ChevronRight } from "lucide-react";
import { AI_MISSIONS, AI_ROOMS, missionOf, type AiMissionId, type AiRoom } from "@/lib/aiLessons";
import { AI_ALL_BONUS, AI_REWARD, useAiNotes } from "@/lib/aiNotes";
import { partsAt } from "@/lib/myRobot";
import { useStore } from "@/lib/store";
import { AiNow, NewsLesson } from "./AiNews";
import type { ActivityProps } from "./AiParts";
import { DogLesson, RpsLesson, TwentyLesson } from "./AiPlay";
import { DrawLesson, FruitLesson } from "./AiTeach";
import { AskLesson, CheckLesson, SecretLesson } from "./AiUse";
import { MixLesson, NextLesson } from "./AiWords";
import { PhraseList } from "./Listen";
import { Button, Modal } from "./Modal";

const ACTIVITIES: Record<AiMissionId, ComponentType<ActivityProps>> = {
  draw: DrawLesson,
  fruit: FruitLesson,
  next: NextLesson,
  mix: MixLesson,
  ask: AskLesson,
  check: CheckLesson,
  secret: SecretLesson,
  dog: DogLesson,
  rps: RpsLesson,
  twenty: TwentyLesson,
  news: NewsLesson,
};

/** One building of the AI hall: a list of activities, the activity itself, and what it taught. */
export function AiPanel({ room }: { room: AiRoom }) {
  const [id, setId] = useState<AiMissionId | null>(null);
  const [coins, setCoins] = useState<number | null>(null);
  const done = useAiNotes((s) => s.done);
  const list = AI_MISSIONS.filter((m) => m.room === room);
  const leave = () => {
    setId(null);
    setCoins(null);
  };

  if (!id)
    return (
      <Modal title={AI_ROOMS[room].name}>
        <p className="break-keep text-slate-600">{AI_ROOMS[room].line}</p>
        <div className="mt-4 grid gap-2.5">
          {list.map((m) => (
            <button key={m.id} data-ai={m.id} onClick={() => setId(m.id)} className="flex min-h-16 w-full items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200">
              <span className="min-w-0 flex-1">
                <span className="block text-[17px] font-bold text-ink">{m.name}</span>
                <span className="mt-0.5 block break-keep text-sm text-slate-600">{m.line}</span>
              </span>
              {done.includes(m.id) ? (
                <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-emerald-700">
                  <Check size={18} /> 마침
                </span>
              ) : (
                <ChevronRight className="shrink-0 text-slate-400" />
              )}
            </button>
          ))}
        </div>
        <p className="mt-4 break-keep text-sm text-slate-600">
          처음 마치면 코인 {AI_REWARD}개, AI관 활동 {AI_MISSIONS.length}가지를 모두 마치면 {AI_ALL_BONUS}개를 더 받아요. 지금까지 {done.length}가지를 마쳤어요.
        </p>
        <Button variant="ghost" onClick={() => useStore.getState().setPanel("ai:robot")} className="mt-3 min-h-12 w-full">
          내 로봇 꾸미기
        </Button>
        {room === "now" && <AiNow />}
      </Modal>
    );

  const m = missionOf(id);
  const Activity = ACTIVITIES[id];
  return (
    <Modal
      title={
        <span className="flex items-center gap-1">
          <button onClick={leave} aria-label="뒤로" className="-ml-3 flex h-11 w-11 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-ink">
            <ArrowLeft size={22} />
          </button>
          {m.name}
        </span>
      }
    >
      {coins === null ? (
        <Activity onDone={() => setCoins(useAiNotes.getState().finish(id))} />
      ) : (
        <div className="rise">
          <p className="text-2xl font-bold text-ink">잘했어요!</p>
          <p className="mt-2 break-keep leading-relaxed text-slate-700">{m.learned}</p>
          <div className="mt-4 rounded-2xl bg-slate-100 px-4 py-3.5">
            <p className="mb-3 break-keep">
              <b lang="en" className="mr-2 text-lg text-accent">{m.word.en}</b>
              <span className="text-slate-700">{m.word.ko}</span>
            </p>
            <PhraseList items={[m.say]} />
          </div>
          <p className="mt-3 text-sm font-semibold text-amber-800">
            {coins > 0 ? `코인 +${coins}${coins > AI_REWARD ? " (AI관 활동을 모두 마친 보너스)" : ""}` : "이미 마친 활동이라 코인은 없어요"}
          </p>
          {coins > 0 && partsAt(done.length).length > 0 && (
            <p className="mt-1 break-keep text-sm font-semibold text-accent">내 로봇의 새 부품이 열렸어요: {partsAt(done.length).map((p) => p.name).join(", ")}</p>
          )}
          <Button onClick={leave} className="mt-4 min-h-14 w-full text-lg">
            다른 활동 보기
          </Button>
        </div>
      )}
    </Modal>
  );
}
