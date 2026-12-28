"use client";

import { useState, type ComponentType } from "react";
import { useStore } from "@/lib/store";
import { HALLS, type GameId } from "@/lib/halls";
import type { GameProps } from "@/components/games/common";
import WordGame from "@/components/games/WordGame";
import SentenceGame from "@/components/games/SentenceGame";
import SpellingGame from "@/components/games/SpellingGame";
import ListeningGame from "@/components/games/ListeningGame";
import MatchGame from "@/components/games/MatchGame";
import BugGame from "@/components/games/BugGame";
import OutputGame from "@/components/games/OutputGame";
import ParsonsGame from "@/components/games/ParsonsGame";
import TypingGame from "@/components/games/TypingGame";
import RobotGame from "@/components/games/RobotGame";
import { teleportRequest } from "@/components/scene/Player";
import { BOOK_ENTRY, LAB_ENTRY, PIZZA_ENTRY, RETRO_ENTRY } from "@/components/scene/villagePlan";
import { Modal } from "./Modal";

type GameInfo = { title: string; emoji: string; desc: string; color: string; Component: ComponentType<GameProps> };

export const GAMES: Record<GameId, GameInfo> = {
  words: { title: "단어 풍선 터뜨리기", emoji: "🎈", desc: "뜻에 맞는 영어 단어 풍선을 터뜨려요. 60초!", color: "from-sky-700 to-indigo-800", Component: WordGame },
  sentence: { title: "문장 퍼즐", emoji: "🧩", desc: "뒤섞인 단어로 영어 문장을 완성해요.", color: "from-indigo-600 to-violet-800", Component: SentenceGame },
  spelling: { title: "스펠링 챌린지", emoji: "🐝", desc: "듣고 영어 단어 철자를 써요.", color: "from-amber-700 to-yellow-900", Component: SpellingGame },
  listening: { title: "듣고 고르기", emoji: "🎧", desc: "영어 문장을 듣고 뜻을 골라요.", color: "from-cyan-700 to-sky-900", Component: ListeningGame },
  match: { title: "단어 짝 맞추기", emoji: "🃏", desc: "카드를 뒤집어 단어와 뜻의 짝을 찾아요.", color: "from-pink-700 to-rose-800", Component: MatchGame },
  bugs: { title: "버그 잡기", emoji: "🐞", desc: "버그가 숨은 줄을 찾고 올바르게 고쳐요.", color: "from-orange-700 to-orange-900", Component: BugGame },
  output: { title: "출력 맞히기", emoji: "🖨️", desc: "코드를 읽고 무엇이 출력될지 맞혀요.", color: "from-emerald-700 to-teal-900", Component: OutputGame },
  parsons: { title: "코드 순서 맞추기", emoji: "🧱", desc: "뒤섞인 코드 줄을 순서대로 쌓아요.", color: "from-green-800 to-green-900", Component: ParsonsGame },
  typing: { title: "코드 타자 연습", emoji: "⌨️", desc: "60초 동안 파이썬 코드를 빠르게 입력해요.", color: "from-slate-600 to-slate-800", Component: TypingGame },
  robot: { title: "로봇 길찾기", emoji: "🤖", desc: "명령 블록으로 로봇을 깃발까지 보내요.", color: "from-fuchsia-700 to-purple-800", Component: RobotGame },
};

export function GamesPanel() {
  const hallId = useStore((s) => s.hallId);
  const best = useStore((s) => s.bestScores);
  const setPanel = useStore((s) => s.setPanel);
  const [game, setGame] = useState<GameId | null>(null);
  const hall = HALLS[hallId];

  if (game) {
    const g = GAMES[game];
    return (
      <Modal title={`${g.emoji} ${g.title}`} wide>
        <g.Component onExit={() => setGame(null)} />
      </Modal>
    );
  }

  return (
    <Modal title={`🎮 ${hall.name} 게임존`} wide>
      <p className="mb-4 text-slate-600">배운 걸로 게임하고 코인을 모아 상점에서 꾸미기 아이템을 사 보세요! (점수 10점당 코인 1개)</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {hall.games.map((id) => {
          const g = GAMES[id];
          return (
            <button
              key={id}
              onClick={() => setGame(id)}
              className={`rounded-2xl bg-gradient-to-br ${g.color} p-5 text-left text-white shadow-lg transition hover:scale-[1.02]`}
            >
              <div className="text-4xl">{g.emoji}</div>
              <div className="mt-2 text-xl font-bold">{g.title}</div>
              <div className="mt-1 text-sm text-white/90">{g.desc}</div>
              <div className="mt-3 text-sm font-semibold">최고 점수: {best[id] ?? 0}</div>
            </button>
          );
        })}
      </div>
      <button
        onClick={() => {
          teleportRequest.current = [...RETRO_ENTRY];
          setPanel("retro");
        }}
        className="mt-3 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200"
      >
        <span className="text-2xl">🪀</span>
        <span className="min-w-0">
          <span className="block font-bold text-ink">추억의 놀이마당으로 가기</span>
          <span className="block break-keep text-sm text-slate-600">비석치기, 제기차기, 딱지치기, 공기놀이, 무궁화 꽃이 피었습니다</span>
        </span>
      </button>
      <button
        onClick={() => {
          teleportRequest.current = [...BOOK_ENTRY];
          setPanel("books");
        }}
        className="mt-3 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200"
      >
        <span className="text-2xl">📖</span>
        <span className="min-w-0">
          <span className="block font-bold text-ink">그림책 나무로 가기</span>
          <span className="block break-keep text-sm text-slate-600">영어 그림책을 듣고, 맞는 그림을 고르고, 따라 말하기</span>
        </span>
      </button>
      <button
        onClick={() => {
          teleportRequest.current = [...PIZZA_ENTRY];
          setPanel("pizza");
        }}
        className="mt-3 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200"
      >
        <span className="text-2xl">🍕</span>
        <span className="min-w-0">
          <span className="block font-bold text-ink">피자 가게로 가기</span>
          <span className="block break-keep text-sm text-slate-600">피자를 분수만큼 자르고 거스름돈을 내주는 수학 놀이</span>
        </span>
      </button>
      <button
        onClick={() => {
          teleportRequest.current = [...LAB_ENTRY];
          setPanel("lab");
        }}
        className="mt-3 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-left transition hover:bg-slate-200"
      >
        <span className="text-2xl">🧪</span>
        <span className="min-w-0">
          <span className="block font-bold text-ink">과학 실험실로 가기</span>
          <span className="block break-keep text-sm text-slate-600">화산 폭발, 공 굴리기, 날마다 물 주는 식물 키우기</span>
        </span>
      </button>
      <p className="mt-4 text-center text-sm text-slate-500">
        다른 관에도 게임이 더 있어요. 캠퍼스 왼쪽 아래 🚪 문으로 갈 수 있어요.
      </p>
    </Modal>
  );
}
