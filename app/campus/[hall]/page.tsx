"use client";

import dynamic from "next/dynamic";
import { useEffect, type CSSProperties } from "react";
import { useParams } from "next/navigation";
import { AccountSync } from "@/components/ui/AccountPanel";
import { Hud } from "@/components/ui/Hud";
import { loadContent } from "@/lib/content-client";
import { HALLS, isHallId } from "@/lib/halls";
import { useCampusConnection } from "./useCampusConnection";
import { useEnterHall } from "./useEnterHall";

const CampusCanvas = dynamic(() => import("@/components/scene/CampusCanvas"), {
  ssr: false,
  loading: () => <div className="flex h-dvh items-center justify-center bg-[#dfe9e6] text-base font-semibold text-ink/70">캠퍼스를 여는 중이에요</div>,
});

/** Puts the campus together: entering, the connection, the 3D world and the HUD each live in their own file. */
export default function CampusPage() {
  const params = useParams<{ hall: string }>();
  const hallId = isHallId(params.hall) ? params.hall : null;
  const ready = useEnterHall(hallId);
  useCampusConnection(hallId, ready);
  useEffect(() => {
    if (ready) void loadContent();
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
