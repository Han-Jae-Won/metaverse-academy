"use client";

import { useEffect } from "react";
import { useTrip } from "@/components/scene/Trip";
import { notesPlaying } from "@/lib/bandSound";
import { useFireworks } from "@/lib/fireworks";
import type { Hall } from "@/lib/halls";
import { myPos } from "@/lib/multiplayer";
import { useSea } from "@/lib/seaPlay";
import { heardNow, roomFor } from "@/lib/soundPlaces";
import { hear, placeNow, quiet } from "@/lib/soundscape";
import { isSpeaking } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { useStudy } from "@/lib/study";
import { useDrive } from "@/lib/drive";
import { paletteFor, useTimeOfDay } from "@/lib/timeOfDay";
import { zoneAt } from "@/lib/world/map";

/** Keeps the sound of the place in step with where you are and what you are doing. Draws nothing. */
export function Soundscape({ kind }: { kind: Hall["kind"] }) {
  useEffect(() => {
    const tick = () => {
      const { panel } = useStore.getState();
      const { mode } = useStudy.getState();
      const fire = mode === "campfire";
      const heard = heardNow(
        { x: myPos.x, z: myPos.z, kind, ride: useTrip.getState().active?.mode ?? (useDrive.getState().driving ? "car" : null), sailing: useSea.getState().sailing, panel, fire },
        placeNow(),
      );
      const room = roomFor({
        hidden: document.hidden,
        speaking: isSpeaking(),
        studying: mode === "study",
        panel,
        notes: notesPlaying(),
        fireworks: !!useFireworks.getState().show,
      });
      hear(heard, {
        night: paletteFor(useTimeOfDay.getState().mode).phase === "night",
        room,
        loud: fire ? 1 : 0,
        flip: zoneAt(myPos.x, myPos.z).id === "park",
      });
    };
    const timer = setInterval(tick, 150);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
      quiet();
    };
  }, [kind]);
  return null;
}
