"use client";

import { ChevronRight } from "lucide-react";
import { TREASURE_COUNT, TREASURE_REWARD, treasureGotToday, useAdventure } from "@/lib/adventure";
import type { Arrival } from "@/lib/arrival";
import { PIECES, festivalOn } from "@/lib/festival";
import { foundToday, stampedToday, useFestival } from "@/lib/festivalNotes";
import { WATER_REWARD, plantWaits, useLab } from "@/lib/lab";
import { useRetention, today } from "@/lib/retention";
import { MONSTER_REWARD, useMonsters } from "@/lib/review";
import { useStore } from "@/lib/store";
import { useContent } from "@/lib/content-client";
import { pickToday } from "@/lib/today";
import { useRoadmap } from "./useRoadmap";

/** Entrance page, for someone who has been here before: the one thing to do today. */
export function TodayCard({ onGo }: { onGo: (a: Arrival) => void }) {
  const { next } = useRoadmap();
  const courses = useContent((s) => s.content.courses);
  const monsters = useMonsters().waiting.length;
  const heardToday = useRetention((r) => r.missionDay === today() && (r.progress.lesson ?? 0) > 0);
  // only the half hidden in the village: the rest is a train or plane ride away
  const treasuresLeft = useAdventure((s) => TREASURE_COUNT / 2 - treasureGotToday(s).filter((i) => i < TREASURE_COUNT / 2).length);
  const begun = useStore((s) => Object.keys(s.completedLessons).length > 0);
  const plant = useLab(plantWaits);
  const festival = festivalOn(today());
  const festivalLeft = PIECES - useFestival(foundToday).length;
  const festivalWaits = !useFestival(stampedToday) && !!festival;
  const pick = pickToday({ monsters, stop: next, heardToday, plantWaits: plant, festivalWaits, treasuresLeft });
  if (!pick) return null;

  const [title, detail, arrival]: [string, string, Arrival] =
    pick.kind === "monster"
      ? [`복습 몬스터 ${pick.count}마리 물리치기`, `전에 틀린 문제를 다시 풀어요. 맞히면 코인 ${MONSTER_REWARD}개`, { kind: "monster" }]
      : pick.kind === "study"
        ? pick.stop.kind === "exam"
          ? [`${courses[pick.stop.courseId].title} 기말 시험 보기`, "강의를 모두 마쳤어요. 합격하면 수료증을 받아요", { kind: "exam", courseId: pick.stop.courseId }]
          : [`${begun ? "이어서 듣기" : "첫 강의 듣기"}: ${pick.stop.lesson.title}`, "강의 하나 듣고 퀴즈까지 풀어요", { kind: "course", start: pick.stop }]
        : pick.kind === "plant"
          ? ["화분에 물 주기", `과학 실험실의 내 식물이 기다려요. 물을 주면 코인 ${WATER_REWARD}개`, { kind: "plant" }]
          : pick.kind === "festival"
            ? [
                `${festival!.emoji} ${festival!.name} 즐기기`,
                festivalLeft ? `마을에 숨은 ${festival!.piece} ${festivalLeft}개를 찾고 계절 낱말을 모아요` : "낱말을 다 모았어요. 퀴즈를 풀고 축제 도장을 받아요",
                { kind: "festival" },
              ]
            : ["마을에서 보물찾기", `오늘의 금화가 마을에 ${pick.left}개 남았어요. 하나에 코인 ${TREASURE_REWARD}개`, { kind: "treasure" }];

  return (
    <button onClick={() => onGo(arrival)} data-today={pick.kind} className="flex min-h-20 w-full items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left text-ink shadow-lg transition hover:brightness-95">
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-accent">오늘은 이것 하나</span>
        <span className="block break-keep text-lg font-bold leading-snug">{title}</span>
        <span className="block break-keep text-sm text-slate-600">{detail}</span>
      </span>
      <ChevronRight className="shrink-0 text-accent" />
    </button>
  );
}
