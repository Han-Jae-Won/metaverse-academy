"use client";

import { useEffect } from "react";
import { monsterSpots } from "@/components/scene/Monsters";
import { teleportRequest } from "@/components/scene/Player";
import { LAB_ENTRY } from "@/components/scene/villagePlan";
import { TREASURE_COUNT, treasureGotToday, treasureSpots, useAdventure } from "@/lib/adventure";
import { takeCarried, useArrival } from "@/lib/arrival";
import { LANDMARKS, viewPoint } from "@/lib/landmarks";
import { useStore } from "@/lib/store";
import { goToMonster } from "./MonsterStatus";

/** Takes a visitor straight to what they picked on the entrance page, or on the progress map in another hall. */
export function ArrivalGuide() {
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
        s.setPanel("course");
        return done();
      }
      if (waiting.kind === "exam") {
        s.setPanel("hall");
        return done();
      }
      if (waiting.kind === "plant") {
        teleportRequest.current = [...LAB_ENTRY];
        s.setPanel("lab:plant");
        return done();
      }
      if (waiting.kind === "landmark") {
        const l = LANDMARKS.find((x) => x.id === waiting.id);
        if (!l) return done();
        if (tries++ === 0) teleportRequest.current = viewPoint(l);
        else if (!teleportRequest.current) {
          s.showToast(`${l.emoji} ${l.name}에 왔어요. ‘구경하기’를 눌러 보세요`);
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
          // the 3D world has loaded and moved them
          s.showToast("💰 앞에 보이는 금화로 걸어가 보세요. 지도의 노란 점이 나머지 보물이에요");
          done();
        }
        return;
      }
      // monsters come out once the 3D world has loaded
      if (monsterSpots.size > 0) {
        goToMonster();
        s.showToast("👾 몬스터 옆이에요. 대결하기 버튼을 눌러 보세요");
        done();
      } else if (++tries > 100) done();
    }, 300);
    return () => clearInterval(t);
  }, []);
  return null;
}
