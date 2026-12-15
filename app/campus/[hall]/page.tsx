"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { HALLS, isHallId } from "@/lib/halls";
import { setHallLayout } from "@/components/scene/layout";
import { useStore } from "@/lib/store";
import { Hud } from "@/components/ui/Hud";
import { loadContent } from "@/lib/content-client";
import { connect, disconnect, sendEmote, updateProfile } from "@/lib/multiplayer";

const CampusCanvas = dynamic(() => import("@/components/scene/CampusCanvas"), {
  ssr: false,
  loading: () => <div className="flex h-dvh items-center justify-center text-xl font-bold text-sky-800">캠퍼스 불러오는 중... 🏫</div>,
});

export default function CampusPage() {
  const router = useRouter();
  const params = useParams<{ hall: string }>();
  const hallId = isHallId(params.hall) ? params.hall : null;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Wait for the saved profile to load from localStorage before deciding.
    const check = () => {
      if (!useStore.getState().name || !hallId) {
        const q = new URLSearchParams(window.location.search);
        if (hallId) q.set("hall", hallId);
        const qs = q.toString();
        return router.replace(qs ? `/?${qs}` : "/");
      }
      const hall = HALLS[hallId];
      setHallLayout(hall);
      useStore.setState({ hallId, panel: null, nearby: null });
      useStore.getState().setLastHall(hallId);
      document.title = `${hall.name} · 메타버스 학원`;
      setReady(true);
    };
    if (useStore.persist.hasHydrated()) check();
    else return useStore.persist.onFinishHydration(check);
  }, [router, hallId]);

  useEffect(() => {
    if (!ready) return;
    void loadContent();
    const s = useStore.getState();
    connect({ name: s.name, color: s.bodyColor, hat: s.hat, look: s.look }, hallId!);
    const unsub = useStore.subscribe((st, prev) => {
      if (st.name !== prev.name || st.bodyColor !== prev.bodyColor || st.hat !== prev.hat || st.look !== prev.look) {
        updateProfile({ name: st.name, color: st.bodyColor, hat: st.hat, look: st.look });
      }
      if (st.emote && st.emote !== prev.emote) sendEmote(st.emote);
    });
    return () => {
      unsub();
      disconnect();
    };
  }, [ready, hallId]);

  if (!ready) return null;
  return (
    <main className="fixed inset-0 select-none">
      <CampusCanvas hall={HALLS[hallId!]} />
      <Hud />
    </main>
  );
}
