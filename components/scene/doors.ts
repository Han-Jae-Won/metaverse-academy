import { HUBS } from "@/lib/world/map";
import { BUILDINGS } from "./layout";
import { LAB_POS, MY_HOUSE, PIZZA_POS, RETRO_POS } from "./villagePlan";

/** A way in that opens by walking into it. `at` is where a walker stands when they touch it. */
export type Door = { id: string; at: [number, number]; out: [number, number]; half: number };

/** How close to `at` counts as touching. */
const TOUCH = 0.25;
/** How far in front of the door you come out again. */
const STEP_OUT = 1.1;
/** A walker's radius, as in resolveCollision. */
const BODY = 0.5;

const door = (id: string, [x, z]: readonly [number, number], out: [number, number], depth: number, half: number): Door => ({
  id,
  at: [x + out[0] * depth, z + out[1] * depth],
  out,
  half,
});

const [hx, hz] = MY_HOUSE.pos;
const hr = Math.hypot(hx, hz);
const SOUTH: [number, number] = [0, 1];

/** Doors that are the same in every hall. The depth is where the walls in SOLIDS stop you, or the front wall for stations and airports. */
const VILLAGE_DOORS: Door[] = [
  door("myroom", MY_HOUSE.pos, [-hx / hr, -hz / hr], Math.max(MY_HOUSE.w, MY_HOUSE.d) / 2 + 0.3 + BODY, 1.2),
  // the shop's sliding door is right of its middle
  door("retro", [RETRO_POS[0] + 0.55, RETRO_POS[1]], SOUTH, 2.85, 1.2),
  // the pizza shop and the lab are open at the front, so their counter is the way in
  door("pizza", PIZZA_POS, SOUTH, 2.24, 1.2),
  door("lab", LAB_POS, SOUTH, 2.24, 1.2),
  ...HUBS.map((h) => door(h.kind, h.building, [-h.out[0], -h.out[1]], 2.25 + BODY, 1.2)),
];

/** Every door of the hall shown now. */
export function doors(): Door[] {
  return [
    ...BUILDINGS.map((b) => door(b.id, b.pos, b.door, (b.door[0] ? b.size[0] : b.size[2]) / 2 + BODY, 1.3)),
    ...VILLAGE_DOORS,
  ];
}

/** Standing against the door. */
export function touches(d: Door, x: number, z: number) {
  const dx = x - d.at[0];
  const dz = z - d.at[1];
  const depth = dx * d.out[0] + dz * d.out[1];
  return depth < TOUCH && depth > -1 && Math.abs(dx * d.out[1] - dz * d.out[0]) < d.half;
}

/** The door someone at (x, z) walks into, heading along the unit vector (dx, dz). Walking past along the wall does not count. */
export function doorAhead(x: number, z: number, dx: number, dz: number): Door | null {
  return doors().find((d) => dx * d.out[0] + dz * d.out[1] < -0.3 && touches(d, x, z)) ?? null;
}

/** Where you stand after coming out. */
export const outside = (d: Door): [number, number] => [d.at[0] + d.out[0] * STEP_OUT, d.at[1] + d.out[1] * STEP_OUT];
