let query: MediaQueryList | null = null;

/** True when the visitor asked their device for less motion; decorative movement should stay off. */
export function reducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  query ??= window.matchMedia("(prefers-reduced-motion: reduce)");
  return query.matches;
}
