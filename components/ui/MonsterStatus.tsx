"use client";

import { useEffect, useRef } from "react";
import { teleportRequest } from "@/components/scene/Player";
import { monsterSpots, nearestMonster } from "@/components/scene/Monsters";
import { daysUntil, useMonsters } from "@/lib/review";
import { useStore } from "@/lib/store";

/** Review monsters in the profile card. Pressing it jumps next to the closest one. */
export function MonsterLine() {
  const { waiting, next } = useMonsters();
  if (waiting.length > 0)
    return (
      <button
        onClick={() => {
          const near = nearestMonster();
          if (!near) return;
          // A jump, because walking there can cross a glowing circle that opens another window.
          const [x, z] = monsterSpots.get(near.key)!;
          const k = 1 - 2.4 / Math.hypot(x, z);
          teleportRequest.current = [x * k, z * k];
        }}
        className="flex w-full justify-between rounded-lg bg-violet-100 px-2 py-1 text-xs font-bold text-violet-800 hover:bg-violet-200"
      >
        <span>👾 복습 몬스터 {waiting.length}마리</span>
        <span>찾아가기 →</span>
      </button>
    );
  if (!next) return null;
  return (
    <div className="flex justify-between text-xs font-semibold text-slate-600">
      <span>👾 다음 복습 몬스터</span>
      <span>{daysUntil(next)}일 뒤</span>
    </div>
  );
}

/** Says once per visit that monsters are out, as soon as no window or other message is in the way. */
export function MonsterNotice() {
  const count = useMonsters().waiting.length;
  const told = useRef(false);
  useEffect(() => {
    if (told.current || count === 0) return;
    const t = setInterval(() => {
      const s = useStore.getState();
      if (s.panel || s.toast) return;
      told.current = true;
      clearInterval(t);
      s.showToast(`👾 복습 몬스터 ${count}마리가 나타났어요!`);
    }, 2000);
    return () => clearInterval(t);
  }, [count]);
  return null;
}
