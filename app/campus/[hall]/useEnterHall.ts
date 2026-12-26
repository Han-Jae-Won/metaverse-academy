"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { setHallLayout } from "@/components/scene/layout";
import { HALLS, type HallId } from "@/lib/halls";
import { claimWelcomeGift, readInvite, rememberInviter, useShare } from "@/lib/share";
import { useStore } from "@/lib/store";

/** Gets the campus and the learner ready, as a guest if need be. True once the hall can be drawn. */
export function useEnterHall(hallId: HallId | null) {
  const router = useRouter();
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

  return ready;
}
