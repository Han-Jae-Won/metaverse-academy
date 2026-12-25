"use client";

import { useEffect } from "react";

/**
 * Phones lay the keyboard over the page. This keeps --kb (its height) and --vt (how far the page was
 * pushed up for it) on <html>, so windows and the chat box can stay in the part that is still visible.
 */
export function KeyboardInset() {
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv || !window.matchMedia("(pointer: coarse)").matches) return;
    const root = document.documentElement;
    let shown = false;
    const update = () => {
      const covered = window.innerHeight - vv.height * vv.scale;
      const kb = covered > 100; // less than this is only the browser's own bars
      root.style.setProperty("--kb", kb ? `${Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop))}px` : "0px");
      root.style.setProperty("--vt", kb ? `${Math.round(vv.offsetTop)}px` : "0px");
      if (kb && !shown) requestAnimationFrame(() => document.activeElement?.closest("[role=dialog]") && document.activeElement.scrollIntoView({ block: "nearest" }));
      shown = kb;
    };
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);
  return null;
}
