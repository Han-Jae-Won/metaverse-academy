"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { trackGame, useRetention } from "./retention";
import { starsFor, type RetroId } from "./retroGames";
import { today, useStore } from "./store";

/** The retro corner: alley games Korean children played before phones. */
export const RETRO_STATUS = "🪀 옛날 놀이 중";
/** Rounds that pay coins each day. */
export const PAID_ROUNDS = 10;
export const COINS_PER_STAR = 3;
/** Once per game, for the first three-star round. */
export const MASTER_BONUS = 20;

export type RetroInfo = { id: RetroId; name: string; line: string; how: string[]; about: string; en: string; ko: string };
export const RETRO_GAMES: RetroInfo[] = [
  {
    id: "biseok",
    name: "비석치기",
    line: "돌을 던지고 나르며 여섯 단계 도전",
    how: ["노란 표시가 비석에 왔을 때 눌러 던져요.", "2단계부터는 돌을 몸에 얹고 톡톡 눌러 걸어가요.", "서두르면 돌이 흔들려 떨어져요."],
    about: "납작한 돌을 세워 놓고 다른 돌로 맞혀 쓰러뜨리는 놀이예요. 단계마다 돌을 얹는 자리가 바뀌어요.",
    en: "I knocked down the stone!",
    ko: "내가 비석을 쓰러뜨렸어!",
  },
  {
    id: "jegi",
    name: "제기차기",
    line: "떨어뜨리지 않고 30번 차기",
    how: ["제기가 발 높이로 내려오면 눌러 차요.", "헛발질을 하면 잠깐 비틀거려요.", "두 번 떨어뜨리면 끝나요."],
    about: "엽전 같은 쇠붙이를 종이나 천으로 싸서 술을 만들고 발로 차던 놀이예요. 겨울과 설에 많이 했어요.",
    en: "How many times can you kick it?",
    ko: "몇 번이나 찰 수 있어?",
  },
  {
    id: "ttakji",
    name: "딱지치기",
    line: "여덟 번 안에 딱지 다섯 장 넘기기",
    how: ["바람이 들어가는 들뜬 쪽을 겨눠 눌러요.", "힘이 가득 찼을 때 한 번 더 눌러 내리쳐요.", "안 넘어가도 칠수록 조금씩 헐거워져요."],
    about: "종이를 접어 만든 딱지로 바닥의 딱지를 쳐서 뒤집는 놀이예요. 넘기면 그 딱지를 가졌어요.",
    en: "I flipped it over!",
    ko: "내가 뒤집었다!",
  },
  {
    id: "gonggi",
    name: "공기놀이",
    line: "한 알부터 꺾기까지",
    how: ["누르면 공기 하나를 던져 올려요.", "떠 있는 동안 필요한 만큼 눌러 줍고, 손에 닿을 때 눌러 받아요.", "마지막 꺾기는 손등으로 받고 다시 잡아요."],
    about: "작은 돌 다섯 개로 하는 놀이예요. 꺾기에서 잡은 수만큼 나이를 먹는다고 해요.",
    en: "Toss one and pick up the rest.",
    ko: "하나를 던지고 나머지를 주워요.",
  },
  {
    id: "mugunghwa",
    name: "무궁화 꽃이 피었습니다",
    line: "술래 몰래 나무까지 다가가기",
    how: ["누르고 있으면 걷고, 떼면 멈춰요.", "술래가 말을 마치면 돌아봐요. 그때 움직이면 걸려요.", "60초 안에 술래를 건드리면 이겨요."],
    about: "술래가 나무를 보고 열 글자를 외치는 동안에만 움직일 수 있어요. 영어권에서는 Red light, green light라고 해요.",
    en: "Red light, green light!",
    ko: "무궁화 꽃이 피었습니다!",
  },
];
export const retroInfo = (id: RetroId) => RETRO_GAMES.find((g) => g.id === id)!;

export type RetroResult = { score: number; stars: number; coins: number; record: boolean; mastered: boolean };
type State = {
  best: Partial<Record<RetroId, number>>;
  paid: { date: string; n: number };
  finish: (id: RetroId, score: number) => RetroResult;
};

export const useRetro = create<State>()(
  persist(
    (set, get) => ({
      best: {},
      paid: { date: "", n: 0 },
      finish: (id, score) => {
        const { best } = get();
        const before = best[id] ?? 0;
        const stars = starsFor(score);
        const n = roundsToday(get());
        const mastered = stars === 3 && starsFor(before) < 3;
        const coins = (n < PAID_ROUNDS ? stars * COINS_PER_STAR : 0) + (mastered ? MASTER_BONUS : 0);
        set({ best: { ...best, [id]: Math.max(before, score) }, ...(stars > 0 ? { paid: { date: today(), n: n + 1 } } : {}) });
        if (coins > 0) useStore.getState().addCoins(coins);
        trackGame(score);
        useRetention.getState().track("retro");
        return { score, stars, coins, record: before > 0 && score > before, mastered };
      },
    }),
    { name: "metaverse-academy-retro-v1", partialize: (s) => ({ best: s.best, paid: s.paid }) },
  ),
);

export function roundsToday(s: Pick<State, "paid">) {
  return s.paid.date === today() ? s.paid.n : 0;
}
export const starTotal = (best: State["best"]) => RETRO_GAMES.reduce((n, g) => n + starsFor(best[g.id] ?? 0), 0);
