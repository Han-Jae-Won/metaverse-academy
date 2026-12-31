"use client";

import { useDrive } from "@/lib/drive";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useTrip } from "@/components/scene/Trip";
import { useSea } from "@/lib/seaPlay";
import { useStore } from "@/lib/store";
import { storyTarget, useStory } from "@/lib/story";
import { CHAPTERS, storyNow, villagerOf } from "@/lib/storyChapters";
import { goStory } from "./StoryPanel";

/** The village story in the profile card: what to do next. Opens the story book. */
export function StoryLine() {
  const done = useStory((s) => s.done.length);
  const todo = useStory((s) => storyTarget(s)?.todo);
  return (
    <button
      onClick={() => useStore.getState().setPanel("story")}
      className="flex w-full justify-between gap-2 rounded-lg bg-accent/10 px-2 py-1 text-xs font-bold text-accent hover:bg-accent/20"
    >
      <span className="min-w-0 truncate">📖 {todo ?? "마을 이야기 완성"}</span>
      <span className="shrink-0">
        {done}/{CHAPTERS.length} →
      </span>
    </button>
  );
}

/** Says once per visit that a villager is looking for help, until the first chapter is done. */
export function StoryNotice() {
  const fresh = useStory((s) => s.done.length === 0 && s.solved.length === 0);
  const told = useRef(false);
  useEffect(() => {
    if (told.current || !fresh) return;
    const t = setInterval(() => {
      const s = useStore.getState();
      if (s.panel || s.toast) return;
      told.current = true;
      clearInterval(t);
      s.showToast("❗ 광장의 우체부 보리가 도움을 찾고 있어요");
    }, 3000);
    return () => clearInterval(t);
  }, [fresh]);
  return null;
}

/** After an errand, a button back to whoever asked. It sits where the sailing and travel bars go, which never show at the same time. */
export function StoryReturn() {
  const back = useStory((s) => {
    const now = storyNow(s);
    return now?.phase === "return" && now.chapter.errand ? now.chapter.giver : null;
  });
  const [hidden, setHidden] = useState<string | null>(null);
  const busy = useStore((s) => !!s.panel || s.nearby === `villager:${back}`);
  const travelling = useTrip((s) => !!s.active);
  const sailing = useSea((s) => s.sailing);
  const driving = useDrive((s) => s.driving);
  if (!back || hidden === back || busy || travelling || sailing || driving) return null;
  return (
    <div className="glass-dark fixed left-1/2 top-[7.75rem] z-20 flex w-max max-w-[calc(100vw-1rem)] -translate-x-1/2 items-center whitespace-nowrap rounded-full pl-2 pr-1 text-sm font-semibold short:top-16">
      <button onClick={goStory} className="min-h-11 truncate px-4 hover:brightness-125">
        📖 {villagerOf(back).name}에게 돌아가기
      </button>
      <button onClick={() => setHidden(back)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-300 hover:text-white" aria-label="돌아가기 버튼 숨기기">
        <X size={18} />
      </button>
    </div>
  );
}
