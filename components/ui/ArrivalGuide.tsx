"use client";

import { useEffect, useState } from "react";
import { MapPin, X } from "lucide-react";
import { monsterSpots } from "@/components/scene/Monsters";
import { teleportRequest } from "@/components/scene/Player";
import { FESTIVAL_ENTRY, LAB_ENTRY } from "@/components/scene/villagePlan";
import { TREASURE_COUNT, treasureGotToday, treasureSpots, useAdventure } from "@/lib/adventure";
import { takeCarried, useArrival } from "@/lib/arrival";
import { LANDMARKS, viewPoint } from "@/lib/landmarks";
import { myPos } from "@/lib/multiplayer";
import { useStore } from "@/lib/store";
import { getTreasureHint, type TreasureHint } from "@/lib/treasureHint";
import { English } from "./Listen";
import { goToMonster } from "./MonsterStatus";

/** Takes a visitor straight to what they picked on the entrance page, and keeps a bottom-pinned arrival card. */
export function ArrivalGuide() {
  const destination = useArrival((s) => s.destination);
  const setDestination = useArrival((s) => s.setDestination);
  const panel = useStore((s) => s.panel);
  const setPanel = useStore((s) => s.setPanel);
  const [hint, setHint] = useState<TreasureHint | null>(null);

  useEffect(() => {
    const carried = takeCarried();
    if (carried) useArrival.setState({ waiting: carried, guided: true });
    const { waiting } = useArrival.getState();
    if (!waiting) return;
    let tries = 0;
    const done = () => {
      clearInterval(t);
      useArrival.setState({ waiting: null });
    };
    const t = setInterval(() => {
      const s = useStore.getState();
      if (waiting.kind === "course") {
        useArrival.setState({ start: waiting.start });
        setDestination({ label: "강의", kind: "course", actionLabel: "시작하기" });
        s.setPanel("course");
        return done();
      }
      if (waiting.kind === "exam") {
        setDestination({ label: "기말 시험", kind: "exam", actionLabel: "시작하기" });
        s.setPanel("hall");
        return done();
      }
      if (waiting.kind === "plant") {
        teleportRequest.current = [...LAB_ENTRY];
        setDestination({ label: "과학 실험실 화분", kind: "plant", actionLabel: "물 주러 가기" });
        s.setPanel("lab:plant");
        return done();
      }
      if (waiting.kind === "festival") {
        teleportRequest.current = [...FESTIVAL_ENTRY];
        setDestination({ label: "축제 마당", kind: "festival", actionLabel: "구경하기" });
        return done();
      }
      if (waiting.kind === "landmark") {
        const l = LANDMARKS.find((x) => x.id === waiting.id);
        if (!l) return done();
        if (tries++ === 0) teleportRequest.current = viewPoint(l);
        else if (!teleportRequest.current) {
          setDestination({ label: `${l.emoji} ${l.name}`, kind: "landmark", id: l.id, actionLabel: "구경하기" });
          done();
        }
        return;
      }
      if (waiting.kind === "treasure") {
        if (tries++ === 0) {
          const got = treasureGotToday(useAdventure.getState());
          const spot = treasureSpots().find((_, i) => i < TREASURE_COUNT / 2 && !got.includes(i));
          if (!spot) return done();
          // the camera looks north, so stand to the south with the coin in view
          teleportRequest.current = [spot[0], spot[1] + 5];
        } else if (!teleportRequest.current) {
          setDestination({ label: "오늘의 보물찾기", kind: "treasure", actionLabel: "가까운 보물" });
          done();
        }
        return;
      }
      // monsters come out once the 3D world has loaded
      if (monsterSpots.size > 0) {
        goToMonster();
        setDestination({ label: "복습 몬스터", kind: "monster", actionLabel: "대결하기" });
        done();
      } else if (++tries > 100) done();
    }, 300);
    return () => clearInterval(t);
  }, [setDestination]);

  // Live English direction & distance hint while hunting treasure.
  useEffect(() => {
    if (destination?.kind !== "treasure") {
      setHint(null);
      return;
    }
    const update = () => {
      const got = treasureGotToday(useAdventure.getState());
      const left = treasureSpots().filter((_, i) => !got.includes(i));
      if (!left.length) {
        setHint(null);
        return;
      }
      let best = left[0];
      let bestDist = Math.hypot(best[0] - myPos.x, best[1] - myPos.z);
      for (const spot of left.slice(1)) {
        const d = Math.hypot(spot[0] - myPos.x, spot[1] - myPos.z);
        if (d < bestDist) {
          best = spot;
          bestDist = d;
        }
      }
      setHint(getTreasureHint([myPos.x, myPos.z], best));
    };
    update();
    const timer = setInterval(update, 600);
    return () => clearInterval(timer);
  }, [destination?.kind]);

  if (!destination || panel) return null;

  const startAction = () => {
    if (destination.kind === "landmark" && destination.id) {
      setPanel(`landmark:${destination.id}`);
    } else if (destination.kind === "course") {
      setPanel("course");
    } else if (destination.kind === "exam") {
      setPanel("hall");
    } else if (destination.kind === "plant") {
      setPanel("lab:plant");
    } else if (destination.kind === "festival") {
      setPanel("festival");
    } else if (destination.kind === "monster") {
      goToMonster();
    } else if (destination.kind === "treasure") {
      const got = treasureGotToday(useAdventure.getState());
      const spot = treasureSpots().find((_, i) => i < TREASURE_COUNT / 2 && !got.includes(i));
      if (spot) teleportRequest.current = [spot[0], spot[1] + 5];
    }
  };

  return (
    <div
      role="status"
      aria-label="도착 안내"
      className="glass fixed bottom-3 left-1/2 z-30 w-[min(24rem,calc(100vw-1rem))] -translate-x-1/2 rounded-2xl !bg-white/95 p-3 shadow-xl sm:bottom-20"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
          <MapPin size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-extrabold text-ink">{destination.label}</div>
          {hint ? (
            <div className="mt-0.5 text-xs text-slate-600">
              <div className="font-semibold text-amber-700">{hint.ko}</div>
              <div className="truncate text-[11px] text-slate-500">
                <English>{hint.en}</English>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-500">도착했어요. 바로 시작해 보세요!</div>
          )}
        </div>
        {destination.actionLabel && (
          <button
            onClick={startAction}
            className="min-h-10 shrink-0 rounded-xl bg-accent px-3 text-xs font-bold text-white hover:brightness-110"
          >
            {destination.actionLabel}
          </button>
        )}
        <button
          onClick={() => setDestination(null)}
          aria-label="그만두기"
          title="그만두기"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
