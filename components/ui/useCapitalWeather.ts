"use client";

import { useCallback, useEffect, useState } from "react";
import type { CityWeather } from "@/lib/lifeQuestions";

type ByCountry = Record<string, CityWeather>;
let kept: { at: number; data: ByCountry } | null = null;
const FRESH_MS = 1_800_000;
const fresh = () => (kept && Date.now() - kept.at < FRESH_MS ? kept.data : null);

/** Weather now in every capital: null while it loads, "failed" when it can't be had. */
export function useCapitalWeather() {
  const [weather, setWeather] = useState<ByCountry | "failed" | null>(fresh);
  useEffect(() => {
    if (weather) return;
    let alive = true;
    fetch("/api/tour/weather")
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        kept = { at: Date.now(), data: (await r.json()) as ByCountry };
        if (alive) setWeather(kept.data);
      })
      .catch(() => alive && setWeather("failed"));
    return () => {
      alive = false;
    };
  }, [weather]);
  return { weather, retry: useCallback(() => setWeather(null), []) };
}
