import type { TimePhase } from "./timeOfDay";

/** Little happenings that appear around the player now and then. Drawn by components/scene/RandomScenes.tsx. */
export type SceneId = "birds" | "butterflies" | "hotAir" | "paperPlane" | "critter" | "bubbles" | "season" | "meteors" | "fireflies" | "lanterns" | "fireworks";

const DAYTIME: TimePhase[] = ["morning", "day", "sunset"];
const EVENING: TimePhase[] = ["sunset", "night"];

export const SCENES: Record<SceneId, TimePhase[] | "always"> = {
  birds: DAYTIME,
  butterflies: ["morning", "day"],
  hotAir: DAYTIME,
  paperPlane: DAYTIME,
  critter: "always",
  bubbles: DAYTIME,
  season: "always",
  meteors: ["night"],
  fireflies: EVENING,
  lanterns: EVENING,
  fireworks: EVENING,
};

/** Seconds until the first scene after arriving, and between scenes. */
export const FIRST_GAP = [6, 12] as const;
export const GAP = [18, 45] as const;

export const between = ([a, b]: readonly [number, number], rnd = Math.random) => a + rnd() * (b - a);

/** A random scene that suits the time of day, skipping the ones shown most recently. */
export function pickScene(phase: TimePhase, recent: SceneId[], rnd = Math.random): SceneId {
  const ok = (Object.keys(SCENES) as SceneId[]).filter((id) => {
    const when = SCENES[id];
    return (when === "always" || when.includes(phase)) && !recent.includes(id);
  });
  return ok[Math.floor(rnd() * ok.length)];
}

export type Season = "spring" | "summer" | "autumn" | "winter";
export function seasonOf(month: number): Season {
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "autumn";
  return "winter";
}
