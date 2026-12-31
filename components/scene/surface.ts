import type { Color } from "three";

/** What a coloured part is made of. The numbers are read by the shader in materials.ts; 7 to 13 only by `built`, 14 and up only by `vehicleMat` in vehicleKit.ts. */
export const SURFACE = { paint: 0, plaster: 1, wood: 2, stone: 3, metal: 4, roof: 5, leaf: 6, block: 7, glass: 8, rock: 9, water: 10, falls: 11, gold: 12, pane: 13, lacquer: 14, chrome: 15, rubber: 16, cabin: 17, lamp: 18 } as const;
export type Surface = keyof typeof SURFACE;

const hsl = { h: 0, s: 0, l: 0 };

/** Guess the material from the campus palette: oak, warm white, stone grey, dark metal. */
export function surfaceOf(c: Color): Surface {
  c.getHSL(hsl, "srgb");
  const hue = hsl.h * 360;
  if (hsl.l < 0.28 && hsl.s < 0.35) return "metal";
  if (hsl.l > 0.86) return "plaster";
  if (hsl.s < 0.2 && hsl.l > 0.35) return "stone";
  if (hue > 14 && hue < 42 && hsl.s > 0.2 && hsl.s < 0.66 && hsl.l < 0.66) return "wood";
  if (hue > 62 && hue < 150 && hsl.s < 0.6 && hsl.l < 0.5) return "leaf";
  return hsl.l > 0.72 && hsl.s < 0.5 ? "plaster" : "paint";
}
