"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

/** Old address: send people to the hall they used last, or to the entrance. */
export default function CampusRedirect() {
  const router = useRouter();
  useEffect(() => {
    const go = () => {
      const s = useStore.getState();
      router.replace(s.name && s.lastHall ? `/campus/${s.lastHall}` : "/");
    };
    if (useStore.persist.hasHydrated()) go();
    else return useStore.persist.onFinishHydration(go);
  }, [router]);
  return null;
}
