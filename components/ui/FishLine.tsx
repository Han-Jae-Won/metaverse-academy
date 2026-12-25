"use client";

import { FISHING_ENTRY } from "@/components/scene/layout";
import { teleportRequest } from "@/components/scene/Player";
import { endTrip, trip } from "@/components/scene/Trip";
import { FISH } from "@/lib/fish";
import { bookCount, useFishing } from "@/lib/fishing";
import { useStore } from "@/lib/store";

/** Jump to the pond from anywhere. You asked to fish, so the game opens right away. */
export function goFishing() {
  if (trip.current) endTrip();
  useStore.getState().setPanel("fishing");
  teleportRequest.current = [...FISHING_ENTRY];
}

/** Fishing in the profile card: the way to the pond, and how full the fish guide is. */
export function FishLine() {
  const n = useFishing((s) => bookCount(s.caught));
  return (
    <button onClick={goFishing} className="flex w-full justify-between rounded-lg bg-accent/10 px-2 py-1 text-xs font-bold text-accent hover:bg-accent/20">
      <span>🎣 낚시 {n > 0 && `${n}/${FISH.length}`}</span>
      <span>하러 가기 →</span>
    </button>
  );
}
