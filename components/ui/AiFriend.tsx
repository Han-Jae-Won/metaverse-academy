"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { FRIEND_NAME } from "@/lib/ai-friend";
import { useStore } from "@/lib/store";

const AiFriendPanel = dynamic(() => import("./AiFriendPanel").then((m) => m.AiFriendPanel), { ssr: false });

/** Button and window of the AI English friend. Renders nothing while the feature is off. */
export function AiFriend() {
  const inHall = useStore((s) => s.hallId === "conversation");
  const panel = useStore((s) => s.panel);
  const setPanel = useStore((s) => s.setPanel);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!inHall) return;
    let live = true;
    fetch("/api/ai-friend")
      .then((r) => r.json())
      .then((d: { enabled?: boolean }) => live && setEnabled(d.enabled === true))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [inHall]);

  if (!enabled || !inHall) return null;
  if (panel === "ai-friend") return <AiFriendPanel />;
  if (panel) return null;
  return (
    <button
      onClick={() => setPanel("ai-friend")}
      className="fixed bottom-40 right-2 z-20 whitespace-nowrap min-h-11 rounded-full bg-accent px-4 text-sm font-bold text-white shadow-lg hover:brightness-110 sm:bottom-4 sm:right-3"
    >
      🤖 {FRIEND_NAME}와 영어 대화
    </button>
  );
}
