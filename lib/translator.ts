"use client";

import { useCallback, useEffect, useState } from "react";
import type { FeedItem } from "./feeds";
import { textsOf, withKorean, type Lang } from "./koreanize";

/** The translator built into Chrome: free, and nothing leaves the device. Other browsers have none. */
type Translator = { translate(text: string): Promise<string> };
type Pair = { sourceLanguage: Lang; targetLanguage: "ko" };
type TranslatorApi = {
  availability(pair: Pair): Promise<"unavailable" | "downloadable" | "downloading" | "available">;
  create(options: Pair & { monitor?: (m: EventTarget) => void }): Promise<Translator>;
};
const api = () => (globalThis as { Translator?: TranslatorApi }).Translator;

const made = new Map<Lang, Promise<Translator>>();
const known = new Map<Lang, Map<string, string>>();

function translator(lang: Lang, onProgress?: (part: number) => void) {
  let t = made.get(lang);
  if (!t) {
    t = api()!.create({
      sourceLanguage: lang,
      targetLanguage: "ko",
      monitor: (m) => m.addEventListener("downloadprogress", (e) => onProgress?.((e as ProgressEvent).loaded)),
    });
    made.set(lang, t);
    t.catch(() => made.delete(lang)); // so that the button can try again
  }
  return t;
}

/** checking: not known yet. none: this browser cannot. ask: it needs a download, which only a tap may start. */
export type TranslateState = "checking" | "none" | "ask" | "loading" | "working" | "done" | "failed";

/** Puts a foreign list into Korean, line by line, as far as this browser can. */
export function useKorean(items: FeedItem[], lang?: Lang) {
  const [state, setState] = useState<TranslateState>("checking");
  const [progress, setProgress] = useState(0);
  const [go, setGo] = useState(false);
  const [, redraw] = useState(0);

  useEffect(() => {
    if (!lang) return;
    let alive = true;
    Promise.resolve(api()?.availability({ sourceLanguage: lang, targetLanguage: "ko" }) ?? "unavailable")
      .catch(() => "unavailable" as const)
      .then((a) => {
        if (!alive) return;
        if (a === "unavailable") setState("none");
        else if (a === "available") setGo(true);
        else setState("ask");
      });
    return () => {
      alive = false;
    };
  }, [lang]);

  useEffect(() => {
    if (!go || !lang) return;
    let alive = true;
    const memory = known.get(lang) ?? new Map<string, string>();
    known.set(lang, memory);
    (async () => {
      try {
        const t = await translator(lang);
        if (alive) setState("working");
        for (const text of textsOf(items, lang)) {
          if (!alive) return;
          if (memory.has(text)) continue;
          const ko = (await t.translate(text).catch(() => "")).trim();
          if (ko) memory.set(text, ko);
          if (alive) redraw((n) => n + 1);
        }
        if (alive) setState("done");
      } catch {
        if (alive) {
          setState("failed");
          setGo(false);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [go, items, lang]);

  /** Must run inside the tap itself, or the browser refuses the download. */
  const start = useCallback(() => {
    if (!lang) return;
    setState("loading");
    translator(lang, setProgress).catch(() => {});
    setGo(true);
  }, [lang]);

  const memory = lang && known.get(lang);
  return { items: memory?.size ? withKorean(items, memory) : items, state, progress, start };
}
