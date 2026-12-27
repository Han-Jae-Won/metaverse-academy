"use client";

import { stopWalk, useGardenWalk } from "@/lib/gardenWalk";
import { STONE_COUNT, breathOn } from "@/lib/mindGarden";

/** What to do on this stone, while walking round the pond. */
export function GardenWalkBanner() {
  const { on, at, standing } = useGardenWalk();
  if (!on) return null;
  return (
    <div className="glass-dark fixed left-1/2 top-16 z-20 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full py-2 pl-5 pr-2 text-sm font-semibold sm:top-20">
      <span aria-live="polite">{standing ? `천천히 ${breathOn(at)}` : at ? "다음 빛나는 돌로 천천히 걸어가요" : "빛나는 돌 위에 서 보세요"}</span>
      <span className="tabular-nums text-slate-300">
        {at + 1}/{STONE_COUNT}
      </span>
      <button onClick={stopWalk} className="min-h-8 rounded-full bg-white/20 px-3.5 text-[13px] hover:bg-white/30 pointer-coarse:min-h-10">
        그만하기
      </button>
    </div>
  );
}
