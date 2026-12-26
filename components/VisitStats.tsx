"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { pageview } from "@vercel/analytics";
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { useArrival } from "@/lib/arrival";
import { firstEntry, startFirstVisit } from "@/lib/first-visit";
import { useStore } from "@/lib/store";
import { cleanUrl, exitPath, hallFromPath, placePath } from "@/lib/visit-stats";

function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = cleanUrl(event.url, window.location.origin);
  return url ? { ...event, url } : null;
}

/** Counts visits, which buildings get opened, and where people leave. See lib/visit-stats.ts for the names. */
export function VisitStats() {
  const pathname = usePathname();
  // read while rendering: entering a hall gives guests a nickname in an effect that runs before ours
  const [isNew] = useState(() => !useStore.getState().name);
  useEffect(() => {
    const inHall = !!hallFromPath(pathname);
    if (pathname !== "/" && !inHall) return;
    startFirstVisit(inHall ? "link" : "home", isNew);
    if (inHall) firstEntry(useArrival.getState().waiting?.kind === "course");
  }, [pathname, isNew]);

  useEffect(() => {
    // Each place counts once per hall and page load, which keeps us inside the free monthly allowance.
    const seen = new Set<string>();
    let last: { hall: string; panel: string } | null = null;

    const unsub = useStore.subscribe((s, prev) => {
      if (!s.panel || s.panel === prev.panel) return;
      const hall = hallFromPath(window.location.pathname);
      if (!hall) return;
      last = { hall, panel: s.panel };
      const path = `/campus/${hall}/${placePath(s.panel)}`;
      if (seen.has(path)) return;
      seen.add(path);
      pageview({ route: "/campus/[hall]/[place]", path });
    });

    let left = false;
    const leave = () => {
      if (left) return;
      left = true;
      const { pathname } = window.location;
      const path = exitPath(pathname, last && last.hall === hallFromPath(pathname) ? last.panel : null);
      pageview({ route: "/exit", path });
    };
    window.addEventListener("pagehide", leave);
    return () => {
      unsub();
      window.removeEventListener("pagehide", leave);
    };
  }, []);

  return <Analytics beforeSend={beforeSend} />;
}
