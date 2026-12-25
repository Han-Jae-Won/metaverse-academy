"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Records the student's own voice for a few seconds, so they can compare it with the model.
 * The sound stays in this page's memory: it is never uploaded or saved, and it goes when the hook unmounts.
 */
const MAX_SECONDS = 8;
export type MemoState = "idle" | "asking" | "recording" | "ready" | "playing" | "blocked";

export const canRecord = () => typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && "MediaRecorder" in window;

export function useVoiceMemo() {
  const [state, setState] = useState<MemoState>("idle");
  const rec = useRef<MediaRecorder | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const url = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const alive = useRef(true);

  const drop = useCallback(() => {
    clearTimeout(timer.current);
    if (rec.current?.state === "recording") {
      rec.current.onstop = null;
      rec.current.stop();
    }
    rec.current?.stream.getTracks().forEach((t) => t.stop());
    rec.current = null;
    audio.current?.pause();
    audio.current = null;
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = null;
  }, []);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      drop();
    };
  }, [drop]);

  const start = async () => {
    drop();
    setState("asking");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      if (alive.current) setState("blocked");
      return;
    }
    const off = () => stream.getTracks().forEach((t) => t.stop());
    // the window was closed while the browser was asking
    if (!alive.current) return off();
    try {
      const r = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => {
        // letting go of the microphone also brings the speaker back to full volume on phones
        off();
        clearTimeout(timer.current);
        url.current = URL.createObjectURL(new Blob(chunks, { type: r.mimeType }));
        setState("ready");
      };
      rec.current = r;
      r.start();
      setState("recording");
      timer.current = setTimeout(() => r.state === "recording" && r.stop(), MAX_SECONDS * 1000);
    } catch {
      off();
      setState("blocked");
    }
  };
  const stop = () => {
    if (rec.current?.state === "recording") rec.current.stop();
  };
  const play = () => {
    if (!url.current) return;
    audio.current?.pause();
    const a = new Audio(url.current);
    audio.current = a;
    a.onended = () => setState("ready");
    setState("playing");
    a.play().catch(() => setState("ready"));
  };
  const pause = () => {
    audio.current?.pause();
    setState((s) => (s === "playing" ? "ready" : s));
  };
  return { state, start, stop, play, pause };
}
