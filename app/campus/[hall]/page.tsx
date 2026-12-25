"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type CSSProperties } from "react";
import { useParams, useRouter } from "next/navigation";
import { HALLS, isHallId } from "@/lib/halls";
import { setHallLayout } from "@/components/scene/layout";
import { useStore } from "@/lib/store";
import { Hud } from "@/components/ui/Hud";
import { AccountSync } from "@/components/ui/AccountPanel";
import { loadContent } from "@/lib/content-client";
import { connect, disconnect, sendEmote, updateProfile } from "@/lib/multiplayer";
import { joinLobby, leaveLobby } from "@/lib/lobby";
import { claimWelcomeGift, readInvite, rememberInviter, useShare } from "@/lib/share";
import { currentFocusStatus, useStudy } from "@/lib/study";
import { FISHING_STATUS } from "@/lib/fishing";
import { RETRO_STATUS } from "@/lib/retro";
import { BOOK_STATUS } from "@/lib/books";
import { PIZZA_STATUS } from "@/lib/pizza";
import { LAB_STATUS } from "@/lib/lab";
import { SAIL_STATUS, SURF_STATUS, useSea } from "@/lib/seaPlay";
import { GOLF_STATUS, isGolf } from "@/lib/leisure";
import { heldInstrument, useBand } from "@/lib/band";
import { bandStatus } from "@/lib/bandNotes";

const CampusCanvas = dynamic(() => import("@/components/scene/CampusCanvas"), {
  ssr: false,
  loading: () => <div className="flex h-dvh items-center justify-center bg-[#dfe9e6] text-base font-semibold text-ink/70">캠퍼스를 여는 중이에요</div>,
});

export default function CampusPage() {
  const router = useRouter();
  const params = useParams<{ hall: string }>();
  const hallId = isHallId(params.hall) ? params.hall : null;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Zero-friction entry: direct links (e.g. from Metamoa or friend invite) spawn right into 3D as a guest.
    const enter = () => {
      if (!hallId) return router.replace("/");
      const inv = readInvite();
      const handleInvite = () => {
        if (inv.ref) rememberInviter(inv.ref);
        if (!useStore.getState().name) {
          const guest = useStore.getState().ensureGuestName();
          useStore.getState().showToast(`👋 ${guest}(으)로 바로 입장했어요! 왼쪽 위에서 닉네임을 바꿀 수 있어요.`);
        }
        claimWelcomeGift();
      };
      if (useShare.persist.hasHydrated()) handleInvite();
      else useShare.persist.onFinishHydration(handleInvite);

      const hall = HALLS[hallId];
      setHallLayout(hall);
      useStore.setState({ hallId, panel: null, nearby: null });
      useStore.getState().setLastHall(hallId);
      document.title = `${hall.name} · 메타버스 학원`;
      setReady(true);
    };
    if (useStore.persist.hasHydrated()) enter();
    else return useStore.persist.onFinishHydration(enter);
  }, [router, hallId]);

  useEffect(() => {
    if (!ready || !hallId) return;
    void loadContent();
    const s = useStore.getState();
    const playing = (panel: string | null) => (panel === "fishing" ? FISHING_STATUS : isGolf(panel) ? GOLF_STATUS : panel === "retro" ? RETRO_STATUS : panel === "books" ? BOOK_STATUS : panel === "pizza" ? PIZZA_STATUS : panel?.startsWith("lab") ? LAB_STATUS : panel === "surf" ? SURF_STATUS : panel === "band" ? bandStatus(heldInstrument(useBand.getState(), useStore.getState().owned)) : null);
    const myStatus = () => playing(useStore.getState().panel) ?? (useSea.getState().sailing ? SAIL_STATUS : null) ?? currentFocusStatus(useStudy.getState());
    const status = myStatus();
    connect({ name: s.name, color: s.bodyColor, hat: s.hat, look: s.look, status }, hallId);
    joinLobby(hallId);

    const pushProfile = () => {
      const st = useStore.getState();
      updateProfile({ name: st.name, color: st.bodyColor, hat: st.hat, look: st.look, status: myStatus() });
    };

    const unsub = useStore.subscribe((st, prev) => {
      if (st.name !== prev.name || st.bodyColor !== prev.bodyColor || st.hat !== prev.hat || st.look !== prev.look || playing(st.panel) !== playing(prev.panel)) {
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

  if (!ready || !hallId) return null;
  return (
    <main className="fixed inset-0 select-none" style={{ "--accent": HALLS[hallId].accent } as CSSProperties}>
      <CampusCanvas hall={HALLS[hallId]} />
      <Hud />
      <AccountSync />
    </main>
  );
}
