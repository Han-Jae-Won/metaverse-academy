"use client";

import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/Modal";

export type GameProps = { onExit: () => void };

/** Record the best score and pay coins (1 per 10 points). Returns coins paid. */
export function finishGame(game: string, score: number) {
  const st = useStore.getState();
  st.recordGame(game, score);
  const coins = Math.max(0, Math.floor(score / 10));
  if (coins > 0) st.addCoins(coins, "게임 보상!");
  return coins;
}

export function GameOver({ score, coins, onRetry, onExit, extra }: { score: number; coins: number; onRetry: () => void; onExit: () => void; extra?: ReactNode }) {
  return (
    <div className="space-y-3 py-10 text-center">
      <div className="text-6xl">🏆</div>
      <div className="text-3xl font-extrabold text-slate-800">{score}점</div>
      <div className="text-slate-600">코인 {coins}개를 받았어요!</div>
      {extra}
      <div className="flex justify-center gap-2 pt-2">
        <Button variant="ghost" onClick={onExit}>
          게임 목록
        </Button>
        <Button onClick={onRetry}>한 번 더!</Button>
      </div>
    </div>
  );
}

export function Ready({ emoji, children, onStart }: { emoji: string; children: ReactNode; onStart: () => void }) {
  return (
    <div className="space-y-4 py-10 text-center">
      <div className="text-6xl">{emoji}</div>
      <div className="mx-auto max-w-md text-lg text-slate-700">{children}</div>
      <Button onClick={onStart}>시작하기</Button>
    </div>
  );
}

export function TopBar({ left, mid, right }: { left: ReactNode; mid?: ReactNode; right: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-2xl bg-slate-100 px-4 py-2 font-bold text-slate-700">
      <span>{left}</span>
      <span className="text-center">{mid}</span>
      <span>{right}</span>
    </div>
  );
}

export function speakEn(text: string, rate = 0.9) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = rate;
  window.speechSynthesis.speak(u);
  return true;
}
