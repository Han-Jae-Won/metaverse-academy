"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Wait for the saved profile to load from localStorage before deciding.
    const check = () => {
      if (!useStore.getState().name) router.replace("/");
      else setReady(true);
    };
    if (useStore.persist.hasHydrated()) check();
    else return useStore.persist.onFinishHydration(check);
  }, [router]);

  useEffect(() => {
    if (!ready) return;
    void loadContent();
    const s = useStore.getState();
    connect({ name: s.name, color: s.bodyColor, hat: s.hat });
    const unsub = useStore.subscribe((st, prev) => {
      if (st.name !== prev.name || st.bodyColor !== prev.bodyColor || st.hat !== prev.hat) {
        updateProfile({ name: st.name, color: st.bodyColor, hat: st.hat });
      }
      if (st.emote && st.emote !== prev.emote) sendEmote(st.emote);
    });
    return () => {
      unsub();
      disconnect();
    };
  }, [ready]);

  if (!ready) return null;
  return (
    <main className="fixed inset-0 select-none">
      <CampusCanvas />
      <Hud />
    </main>
  );
}
