"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { windowLock } from "@/lib/windowLock";

const guarded = () => !!window.history.state?.academyWindow;

/**
 * On phones the back button (or back swipe) closes the open window instead of leaving the campus.
 * Opening a window puts one extra step in the history. Closing it another way leaves that step there
 * for the next window, so the first "back" on the open campus only says that one more will leave.
 */
export function useBackButton() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    const guard = () => {
      if (useStore.getState().panel && !guarded()) window.history.pushState({ academyWindow: true }, "");
    };
    const off = useStore.subscribe((s, prev) => {
      if (s.panel !== prev.panel) guard();
    });
    const onPop = () => {
      if (guarded()) return; // came forward again
      const s = useStore.getState();
      if (s.panel && windowLock.current) {
        guard();
        s.showToast(windowLock.current);
      } else if (s.panel) s.setPanel(null);
      else s.showToast("한 번 더 뒤로 가면 캠퍼스에서 나가요");
    };
    window.addEventListener("popstate", onPop);
    return () => {
      off();
      window.removeEventListener("popstate", onPop);
    };
  }, []);
}
