import { STORAGE_KEYS } from "./storageKeys";

let query: MediaQueryList | null = null;

/** True when the visitor asked their device (or the in-app settings) for less motion. */
export function reducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.viewSettings);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: { reduceMotion?: boolean } };
      if (parsed?.state?.reduceMotion) return true;
    }
  } catch {
    // ignore storage errors
  }
  if (!window.matchMedia) return false;
  query ??= window.matchMedia("(prefers-reduced-motion: reduce)");
  return query.matches;
}
