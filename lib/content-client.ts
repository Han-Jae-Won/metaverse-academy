"use client";

import { create } from "zustand";
import { COURSE_IDS, DEFAULT_CONTENT, normalizeContent, type Content } from "./content";
import type { Course } from "./courses/types";

type S = { content: Content; loaded: boolean };

/** Course content for the campus. Starts with the built-in courses, then swaps in what the admin saved. */
export const useContent = create<S>(() => ({ content: DEFAULT_CONTENT, loaded: false }));

let inflight: Promise<void> | null = null;
export function loadContent() {
  if (!inflight) {
    inflight = fetch("/api/content", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((c) => {
        if (c && !c.error) useContent.setState({ content: normalizeContent(c), loaded: true });
        else useContent.setState({ loaded: true });
      })
      .catch(() => useContent.setState({ loaded: true }))
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export function courseList(c: Content): Course[] {
  return COURSE_IDS.map((id) => c.courses[id]);
}
