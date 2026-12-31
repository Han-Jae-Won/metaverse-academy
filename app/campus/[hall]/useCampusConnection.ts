"use client";

import { driveStatus, useDrive } from "@/lib/drive";
import { useEffect } from "react";
import { panelStatus } from "@/components/ui/panels";
import { useBand } from "@/lib/band";
import type { HallId } from "@/lib/halls";
import { joinLobby, leaveLobby } from "@/lib/lobby";
import { connect, disconnect, sendEmote, updateProfile } from "@/lib/multiplayer";
import { SAIL_STATUS, useSea } from "@/lib/seaPlay";
import { useStore } from "@/lib/store";
import { currentFocusStatus, useStudy } from "@/lib/study";

/** Joins the hall's channel and keeps friends up to date on how you look and what you are doing. */
export function useCampusConnection(hallId: HallId | null, ready: boolean) {
  useEffect(() => {
    if (!ready || !hallId) return;
    const s = useStore.getState();
    const myStatus = () => panelStatus(useStore.getState().panel) ?? (useSea.getState().sailing ? SAIL_STATUS : null) ?? (useDrive.getState().driving ? driveStatus() : null) ?? currentFocusStatus(useStudy.getState());
    const status = myStatus();
    connect({ name: s.name, color: s.bodyColor, hat: s.hat, look: s.look, status }, hallId);
    joinLobby(hallId);

    const pushProfile = () => {
      const st = useStore.getState();
      updateProfile({ name: st.name, color: st.bodyColor, hat: st.hat, look: st.look, status: myStatus() });
    };

    const unsub = useStore.subscribe((st, prev) => {
      if (st.name !== prev.name || st.bodyColor !== prev.bodyColor || st.hat !== prev.hat || st.look !== prev.look || panelStatus(st.panel) !== panelStatus(prev.panel)) {
        pushProfile();
      }
      if (st.emote && st.emote !== prev.emote && st.emote !== "fish" && st.emote !== "golf" && st.emote !== "surf" && st.emote !== "band") sendEmote(st.emote);
    });
    const unsubSea = useSea.subscribe((s, prev) => s.sailing !== prev.sailing && pushProfile());
    const unsubBand = useBand.subscribe((b, prev) => b.inst !== prev.inst && pushProfile());
    const unsubStudy = useStudy.subscribe(pushProfile);
    // Refresh overhead study countdown for remote peers every 10 seconds while studying
    const studySync = setInterval(() => {
      if (useStudy.getState().mode === "study") pushProfile();
    }, 10_000);

    return () => {
      unsub();
      unsubStudy();
      unsubSea();
      unsubBand();
      clearInterval(studySync);
      leaveLobby();
      disconnect();
    };
  }, [ready, hallId]);
}
