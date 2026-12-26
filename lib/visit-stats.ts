/**
 * Names used in Vercel Web Analytics. The free plan has no custom events, so opening a building
 * or leaving the site is recorded as a page view with a made-up path:
 *   /campus/zoo/games   opened the game zone in the zoo
 *   /exit/zoo/games     left the site; the game zone was the last thing opened
 *   /exit/zoo/start     left the zoo without opening anything
 *   /exit/home          left from the entrance page
 *   /first/...          how far first-time visitors get, see lib/first-visit.ts
 */

/** "landmark:eiffel" → "landmark/eiffel" */
export function placePath(panel: string): string {
  return panel.split(":").map(encodeURIComponent).join("/");
}

/** The hall in a real campus address, or null on any other page. */
export function hallFromPath(pathname: string): string | null {
  return /^\/campus\/([^/]+)\/?$/.exec(pathname)?.[1] ?? null;
}

export function exitPath(pathname: string, lastPanel: string | null): string {
  const hall = hallFromPath(pathname);
  if (hall) return `/exit/${hall}/${lastPanel ? placePath(lastPanel) : "start"}`;
  return pathname === "/" ? "/exit/home" : `/exit${pathname}`;
}

/**
 * Cleans an address before it is sent. Invite and room links carry nicknames in the query (?ref=, ?d=),
 * so the whole query goes. Returns null for pages that are not visitor traffic.
 */
export function cleanUrl(url: string, origin: string): string | null {
  const u = new URL(url, origin);
  if (/^(\/exit)?\/admin(\/|$)/.test(u.pathname)) return null;
  return u.origin + u.pathname;
}
