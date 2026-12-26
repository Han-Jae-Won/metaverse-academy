"use client";

import { useState } from "react";
import { Smile, Sparkles, UserPlus, X } from "lucide-react";
import { launchFireworks } from "@/lib/fireworks";
import { sendFireworks } from "@/lib/multiplayer";
import { shareInvite } from "@/lib/share";
import { EMOTE_ICONS, myEmotes } from "@/lib/shop";
import { useStore } from "@/lib/store";

/** Bottom: emotes, fireworks and inviting a friend. */
export function EmoteBar() {
  const panel = useStore((s) => s.panel);
  const hallId = useStore((s) => s.hallId);
  const playEmote = useStore((s) => s.playEmote);
  const emotes = myEmotes(useStore((s) => s.owned));
  const [emotesOpen, setEmotesOpen] = useState(false);
  if (panel) return null;

  return (
    <div className="fixed bottom-6 right-3 z-20 flex max-w-[calc(100vw-1.5rem)] flex-col items-end gap-2 sm:bottom-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 short:bottom-4 short:left-auto short:right-3 short:translate-x-0">
      <div
        className={`glass gap-1 rounded-2xl p-1.5 sm:flex sm:max-w-[60vw] sm:overflow-x-auto ${emotesOpen ? "rise grid grid-cols-4 short:flex" : "hidden short:hidden"}`}
      >
        {emotes.map((id, i) => (
          <button
            key={id}
            onClick={() => {
              playEmote(id);
              setEmotesOpen(false);
            }}
            className="relative h-11 w-11 shrink-0 rounded-xl text-[22px] transition hover:bg-ink/8"
            aria-label={id}
          >
            {EMOTE_ICONS[id]}
            <span className="absolute bottom-0 right-1 hidden text-[10px] font-semibold text-slate-400 sm:inline">{i + 1}</span>
          </button>
        ))}
        <button
          onClick={() => {
            const seed = launchFireworks();
            if (seed === null) useStore.getState().showToast("🎆 지금 불꽃놀이 중이에요. 하늘을 보세요!");
            else sendFireworks(seed);
            setEmotesOpen(false);
          }}
          className="hud-btn max-sm:col-span-4 sm:h-11"
          title="불꽃놀이 쏘아 올리기 (같은 캠퍼스 친구에게도 보여요)"
        >
          <Sparkles /> 불꽃놀이
        </button>
        <button onClick={() => shareInvite(hallId)} className="hud-btn max-sm:col-span-4 sm:h-11" title="친구 초대 링크 보내기 (하루 한 번 코인)">
          <UserPlus /> 초대
        </button>
      </div>
      <button
        onClick={() => setEmotesOpen((o) => !o)}
        className="glass flex h-14 w-14 items-center justify-center rounded-full sm:hidden short:flex"
        aria-label={emotesOpen ? "동작 닫기" : "동작, 불꽃놀이, 친구 초대"}
        aria-expanded={emotesOpen}
      >
        {emotesOpen ? <X size={24} /> : <Smile size={26} />}
      </button>
    </div>
  );
}
