import type { Region } from "../landmarks";

/**
 * The world map: a village island in the middle of the sea and one island per continent.
 * The play island (park golf and games) lies just south of the village, over a footbridge.
 * Asia and Europe are linked to the village (and to each other) by sea railways; everywhere else you fly.
 * Coordinates are [x, z] with north at -z. Nothing here depends on three.js.
 */
export type ZoneId = "village" | "park" | "dino" | Region;
export type Vec2 = [number, number];
export type Zone = { id: ZoneId; name: string; emoji: string; pos: Vec2; r: number; grass: string; sand: string };

export const ZONES: Zone[] = [
  { id: "village", name: "학원 마을", emoji: "🏡", pos: [0, 0], r: 74, grass: "#86a552", sand: "#ead9b0" },
  { id: "park", name: "놀이섬", emoji: "⛳", pos: [0, 160], r: 68, grass: "#7fa84f", sand: "#ead9b0" },
  { id: "asia", name: "아시아", emoji: "🌏", pos: [-190, -300], r: 100, grass: "#84a452", sand: "#e6d6ae" },
  { id: "europe", name: "유럽", emoji: "🏰", pos: [-560, -90], r: 100, grass: "#7b9f55", sand: "#e3d8bb" },
  { id: "africa", name: "아프리카", emoji: "🦁", pos: [-560, 480], r: 74, grass: "#c0a65c", sand: "#ecd29a" },
  { id: "oceania", name: "오세아니아", emoji: "🐨", pos: [150, 640], r: 74, grass: "#c08d5a", sand: "#f3e8c8" },
  { id: "samerica", name: "남아메리카", emoji: "🦜", pos: [820, 470], r: 74, grass: "#5f9147", sand: "#e8dcb4" },
  { id: "namerica", name: "북아메리카", emoji: "🌎", pos: [800, -330], r: 74, grass: "#91a35c", sand: "#e2d3ab" },
  { id: "dino", name: "공룡섬", emoji: "🦖", pos: [340, -280], r: 88, grass: "#5c7d3c", sand: "#d9c8a1" },
];
const BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z])) as Record<ZoneId, Zone>;
export const zoneOf = (id: ZoneId) => BY_ID[id];

/** Distance from the zone's centre to its shoreline in a direction (angle from atan2(z, x)). Gently uneven, so islands do not look stamped. */
export function coastR(zone: Zone, angle: number) {
  const k = zone.pos[0] * 0.013 + zone.pos[1] * 0.007;
  return zone.r * (1 + 0.022 * Math.sin(3 * angle + k) + 0.016 * Math.sin(5 * angle + 2 * k + 1));
}

/** The island at this point, or the closest one when over the sea. */
export function zoneAt(x: number, z: number): Zone {
  let best = ZONES[0];
  let bestD = Infinity;
  for (const zone of ZONES) {
    const d = Math.hypot(x - zone.pos[0], z - zone.pos[1]) - zone.r;
    if (d < bestD) {
      bestD = d;
      best = zone;
    }
  }
  return best;
}

/** Footbridge from the village to the play island. It runs along x = 0, from the first z to the second. */
export const BRIDGE = { from: 69, to: 96, half: 2 };
const onBridge = (x: number, z: number) => Math.abs(x) <= BRIDGE.half - 0.4 && z >= BRIDGE.from && z <= BRIDGE.to;

/** Jetty on the village's north beach, where boats leave. Along x = 0, from its end over the water to the sand. */
export const JETTY = { from: -86, to: -70, half: 1.3 };
const onJetty = (x: number, z: number) => Math.abs(x) <= JETTY.half - 0.3 && z >= JETTY.from + 0.4 && z <= JETTY.to;

/** How close to the water you can walk. */
const SHORE = 1.5;
export function onLand(x: number, z: number) {
  return onBridge(x, z) || onJetty(x, z) || onIsland(x, z);
}
function onIsland(x: number, z: number) {
  const zone = zoneAt(x, z);
  const dx = x - zone.pos[0];
  const dz = z - zone.pos[1];
  return Math.hypot(dx, dz) <= coastR(zone, Math.atan2(dz, dx)) - SHORE + 0.01;
}
export function clampToLand(x: number, z: number): Vec2 {
  if (z > BRIDGE.from && z < BRIDGE.to && Math.abs(x) < BRIDGE.half + 2 && !onIsland(x, z)) {
    return [Math.max(0.4 - BRIDGE.half, Math.min(BRIDGE.half - 0.4, x)), z];
  }
  if (z < JETTY.to && z > JETTY.from - 2 && Math.abs(x) < JETTY.half + 1.5 && !onIsland(x, z)) {
    return [Math.max(0.3 - JETTY.half, Math.min(JETTY.half - 0.3, x)), Math.max(JETTY.from + 0.4, z)];
  }
  const zone = zoneAt(x, z);
  const dx = x - zone.pos[0];
  const dz = z - zone.pos[1];
  const d = Math.hypot(dx, dz);
  const max = coastR(zone, Math.atan2(dz, dx)) - SHORE;
  return d <= max ? [x, z] : [zone.pos[0] + (dx / d) * max, zone.pos[1] + (dz / d) * max];
}

// ── airports and stations ────────────────────────────────────────────────
/** A stop on an island's shore. `out` points from the island centre toward the sea; buildings face the other way. */
export type Hub = { zone: ZoneId; kind: "airport" | "station"; out: Vec2; building: Vec2; spot: Vec2; drop: Vec2; runway: Vec2 };
export const RUNWAY_LENGTH = 40;

const TRAIN_ZONES: ZoneId[] = ["village", "asia", "europe"];
const unit = (x: number, z: number): Vec2 => {
  const d = Math.hypot(x, z) || 1;
  return [x / d, z / d];
};
function makeHub(zone: Zone, kind: Hub["kind"], out: Vec2): Hub {
  const at = (back: number): Vec2 => [zone.pos[0] + out[0] * (zone.r - back), zone.pos[1] + out[1] * (zone.r - back)];
  return { zone: zone.id, kind, out, building: at(22), spot: at(26.4), drop: at(30), runway: at(12.5) };
}
export const HUBS: Hub[] = ZONES.flatMap((z) => {
  if (z.id === "park") return [];
  if (z.id === "village") return [makeHub(z, "station", [-1, 0]), makeHub(z, "airport", [1, 0])];
  const home = unit(-z.pos[0], -z.pos[1]);
  if (TRAIN_ZONES.includes(z.id)) return [makeHub(z, "station", home), makeHub(z, "airport", [-home[0], -home[1]])];
  return [makeHub(z, "airport", home)];
});
export const hubOf = (zone: ZoneId, kind: Hub["kind"]) => HUBS.find((h) => h.zone === zone && h.kind === kind);

// ── railways ─────────────────────────────────────────────────────────────
export type RailLine = { a: ZoneId; b: ZoneId; from: Vec2; to: Vec2 };
const PAIRS: [ZoneId, ZoneId][] = [
  ["village", "asia"],
  ["village", "europe"],
  ["asia", "europe"],
];
/** Each station has two platforms; lines are handed out so that they never cross. */
function platform(at: ZoneId, to: ZoneId): Vec2 {
  const hub = hubOf(at, "station")!;
  const z = zoneOf(at);
  const side: Vec2 = [-hub.out[1], hub.out[0]];
  const lean = (id: ZoneId) => {
    const d = unit(zoneOf(id).pos[0] - z.pos[0], zoneOf(id).pos[1] - z.pos[1]);
    return d[0] * side[0] + d[1] * side[1];
  };
  const other = TRAIN_ZONES.find((t) => t !== at && t !== to)!;
  const s = lean(to) > lean(other) ? 4.5 : -4.5;
  const r = z.r - 13;
  return [z.pos[0] + hub.out[0] * r + side[0] * s, z.pos[1] + hub.out[1] * r + side[1] * s];
}
export const RAIL_LINES: RailLine[] = PAIRS.map(([a, b]) => ({ a, b, from: platform(a, b), to: platform(b, a) }));

const TRACK_TOP = 6;
const RAMP = 46;
/** Height of the rail deck `s` units along a line of length `d`: up from the station, level over the sea, down again. */
export function trackY(s: number, d: number) {
  const u = Math.max(0, Math.min(1, Math.min(s, d - s) / RAMP));
  return 0.12 + (TRACK_TOP - 0.12) * u * u * (3 - 2 * u);
}

/** How far a point lies out at sea, from the nearest shoreline; negative on land. */
export function offshore(x: number, z: number) {
  let best = Infinity;
  for (const zone of ZONES) {
    const dx = x - zone.pos[0];
    const dz = z - zone.pos[1];
    best = Math.min(best, Math.hypot(dx, dz) - coastR(zone, Math.atan2(dz, dx)));
  }
  return best;
}

/** The play island has no station or airport of its own: its travellers use the village's. */
export const travelZone = (id: ZoneId): ZoneId => (id === "park" ? "village" : id);

/** How you get from one island to another. */
export type TripMode = "plane" | "heli" | "balloon" | "ship" | "train" | "car";
/** Craft a student can ask for. Without a choice, modeBetween decides. */
export type Craft = "plane" | "heli" | "balloon" | "ship";
export const RIDES: Record<TripMode, { emoji: string; name: string }> = {
  train: { emoji: "🚆", name: "기차" },
  plane: { emoji: "✈️", name: "비행기" },
  heli: { emoji: "🚁", name: "헬리콥터" },
  balloon: { emoji: "🎈", name: "열기구" },
  ship: { emoji: "🚢", name: "배" },
  car: { emoji: "🚗", name: "자동차" },
};
export function modeBetween(from: ZoneId, to: ZoneId): TripMode {
  const a = travelZone(from);
  const b = travelZone(to);
  if (a === b) return "car";
  return TRAIN_ZONES.includes(a) && TRAIN_ZONES.includes(b) ? "train" : "plane";
}
/** The same, with the craft the student picked. Planes and ships cross between islands; the other two can go anywhere. */
export function modeWith(craft: Craft | null, from: ZoneId, to: ZoneId): TripMode {
  if (!craft || ((craft === "plane" || craft === "ship") && travelZone(from) === travelZone(to))) return modeBetween(from, to);
  return craft;
}

// ── sea routes for ships ─────────────────────────────────────────────────
function portOf(id: ZoneId, otherId: ZoneId): { berth: Vec2; drop: Vec2 } {
  const z = zoneOf(id);
  const o = zoneOf(otherId);
  if (id === "village") {
    const side = o.pos[0] >= 0 ? 1 : -1;
    return { berth: [side * 9, -92], drop: [0, -68.5] };
  }
  const base = Math.atan2(o.pos[1] - z.pos[1], o.pos[0] - z.pos[0]);
  for (const delta of [0, 0.45, -0.45, 0.85, -0.85, 1.25, -1.25, 1.65, -1.65]) {
    const a = base + delta;
    const r = coastR(z, a);
    const drop: Vec2 = [z.pos[0] + Math.cos(a) * (r - 6), z.pos[1] + Math.sin(a) * (r - 6)];
    const berth: Vec2 = [z.pos[0] + Math.cos(a) * (r + 16), z.pos[1] + Math.sin(a) * (r + 16)];
    if (clearOfTransit(drop[0], drop[1], 6) && clearOfTransit(berth[0], berth[1], 8) && offshore(berth[0], berth[1]) >= 12) {
      return { berth, drop };
    }
  }
  const r = coastR(z, base);
  return {
    berth: [z.pos[0] + Math.cos(base) * (r + 16), z.pos[1] + Math.sin(base) * (r + 16)],
    drop: [z.pos[0] + Math.cos(base) * (r - 6), z.pos[1] + Math.sin(base) * (r - 6)],
  };
}

function pushToOpenSea(x: number, z: number, sideHint: number): Vec2 {
  // village + footbridge + play island form one connected barrier: round it cleanly
  const blockers: { cx: number; cz: number; minR: (ang: number) => number }[] = [
    ...ZONES.map((zone) => ({
      cx: zone.pos[0],
      cz: zone.pos[1],
      minR: (ang: number) => coastR(zone, ang) + 22,
    })),
    { cx: 0, cz: 82, minR: () => 88 },
    { cx: 0, cz: -82, minR: () => 24 },
  ];
  for (let pass = 0; pass < 4; pass++) {
    for (const b of blockers) {
      let dx = x - b.cx;
      let dz = z - b.cz;
      let d = Math.hypot(dx, dz);
      if (d < 1e-3) {
        dx = sideHint;
        dz = 0;
        d = 1;
      }
      const want = b.minR(Math.atan2(dz, dx));
      if (d < want) {
        x = b.cx + (dx / d) * want;
        z = b.cz + (dz / d) * want;
      }
    }
    // avoid low railway ramps near stations before the deck rises to 6m
    for (const l of RAIL_LINES) {
      const len = Math.hypot(l.to[0] - l.from[0], l.to[1] - l.from[1]);
      const ux = (l.to[0] - l.from[0]) / len;
      const uz = (l.to[1] - l.from[1]) / len;
      const along = (x - l.from[0]) * ux + (z - l.from[1]) * uz;
      if (along < -4 || along > len + 4 || trackY(Math.max(0, Math.min(len, along)), len) > 5.7) continue;
      const side = -(x - l.from[0]) * uz + (z - l.from[1]) * ux;
      if (Math.abs(side) < 7) {
        const push = ((side === 0 ? sideHint : Math.sign(side)) * 7) - side;
        x -= uz * push;
        z += ux * push;
      }
    }
  }
  return [x, z];
}

/** Smooth open-sea polyline between two islands, plus a shore landing spot at the destination. */
export function shipRoute(from: ZoneId, to: ZoneId): { path: Vec2[]; drop: Vec2; length: number } {
  const a = travelZone(from);
  const b = travelZone(to);
  const start = portOf(a, b);
  const end = portOf(b, a);
  const sideHint = start.berth[0] + end.berth[0] >= 0 ? 1 : -1;
  const N = 60;
  const clearCentral = (p: Vec2, q: Vec2) =>
    distToSegment(0, 0, p, q) > 104 && distToSegment(0, 82, p, q) > 92 && distToSegment(0, 160, p, q) > 98;
  let mid: Vec2 = [(start.berth[0] + end.berth[0]) / 2, (start.berth[1] + end.berth[1]) / 2];
  if (!clearCentral(start.berth, end.berth)) {
    const gates: Vec2[] = [
      [0, -185],
      [0, 325],
      [-185, 72],
      [185, 72],
      [-180, -175],
      [180, -175],
      [-180, 315],
      [180, 315],
    ];
    let bestCost = Infinity;
    for (const g of gates) {
      if (!clearCentral(start.berth, g) || !clearCentral(g, end.berth)) continue;
      const cost = Math.hypot(g[0] - start.berth[0], g[1] - start.berth[1]) + Math.hypot(end.berth[0] - g[0], end.berth[1] - g[1]);
      if (cost < bestCost) {
        bestCost = cost;
        mid = g;
      }
    }
  }
  const ctrl: Vec2 = [
    2 * mid[0] - 0.5 * (start.berth[0] + end.berth[0]),
    2 * mid[1] - 0.5 * (start.berth[1] + end.berth[1]),
  ];
  const pts: Vec2[] = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    const inv = 1 - t;
    return [
      inv * inv * start.berth[0] + 2 * inv * t * ctrl[0] + t * t * end.berth[0],
      inv * inv * start.berth[1] + 2 * inv * t * ctrl[1] + t * t * end.berth[1],
    ];
  });
  for (let iter = 0; iter < 18; iter++) {
    for (let i = 1; i < N; i++) {
      const mx = pts[i][0] * 0.4 + (pts[i - 1][0] + pts[i + 1][0]) * 0.3;
      const mz = pts[i][1] * 0.4 + (pts[i - 1][1] + pts[i + 1][1]) * 0.3;
      pts[i] = pushToOpenSea(mx, mz, sideHint);
    }
  }
  // subdivide once more and relax so every chord stays well out at sea
  const fine: Vec2[] = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const mid = pushToOpenSea((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2, sideHint);
    fine.push(mid, pts[i + 1]);
  }
  for (let iter = 0; iter < 4; iter++) {
    for (let i = 1; i < fine.length - 1; i++) {
      const mx = fine[i][0] * 0.5 + (fine[i - 1][0] + fine[i + 1][0]) * 0.25;
      const mz = fine[i][1] * 0.5 + (fine[i - 1][1] + fine[i + 1][1]) * 0.25;
      fine[i] = pushToOpenSea(mx, mz, sideHint);
    }
  }
  let length = 0;
  for (let i = 1; i < fine.length; i++) length += Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]);
  return { path: fine, drop: end.drop, length };
}

/** Position and heading at arc-length distance `s` along a `shipRoute` path. */
export function shipSample(path: Vec2[], s: number): Vec2 {
  if (s <= 0) return path[0];
  let rem = s;
  for (let i = 1; i < path.length; i++) {
    const seg = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    if (rem <= seg || i === path.length - 1) {
      const t = seg > 0 ? Math.min(1, rem / seg) : 0;
      return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * t, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * t];
    }
    rem -= seg;
  }
  return path[path.length - 1];
}

// ── keeping the ground clear ─────────────────────────────────────────────
export function distToSegment(px: number, pz: number, [ax, az]: Vec2, [bx, bz]: Vec2) {
  const vx = bx - ax;
  const vz = bz - az;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz || 1)));
  return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
}
export function runwayEnds(h: Hub): [Vec2, Vec2] {
  const sx = (-h.out[1] * RUNWAY_LENGTH) / 2;
  const sz = (h.out[0] * RUNWAY_LENGTH) / 2;
  return [
    [h.runway[0] - sx, h.runway[1] - sz],
    [h.runway[0] + sx, h.runway[1] + sz],
  ];
}
/** True when nothing built for travel (runway, terminal, station, rails) is within `gap` of the point. */
export function clearOfTransit(x: number, z: number, gap: number) {
  return (
    HUBS.every(
      (h) =>
        distToSegment(x, z, h.building, h.drop) > gap + 4 &&
        (h.kind === "station" || distToSegment(x, z, ...runwayEnds(h)) > gap + 4),
    ) && RAIL_LINES.every((l) => distToSegment(x, z, l.from, l.to) > gap + 1.5)
  );
}

// ── village streets ──────────────────────────────────────────────────────
export const PROMENADE_R = 46;
/** The promenade is open between these angles (degrees, from +x toward +z), where the fishing pond sits. */
export const PROMENADE_GAP: Vec2 = [12, 62];
/** Lanes from the plaza to the promenade. They bend round the zoo pens and the side buildings. */
export function villageLanes(pond: boolean): Vec2[][] {
  return [
    [[-7.8, 1.6], [-20, 5.8], [-34, 6.2], [-46, 0]],
    [[7.8, 1.6], [20, 5.8], [34, 6.2], [46, 0]],
    // to the retro corner, between the plaza lane and the promenade
    [[-22, 5.9], [-22.6, 17], [-24, 24], [-29, 26.5], [-32.5, 32.5]],
    // north to the reading tree, behind the west building
    [[-24.8, 6], [-24.8, -8], [-26, -16], [-26, -23]],
    // north to the pizza shop, between the east building and the zoo pen beside it
    [[24.3, 6], [24.3, -8], [26, -16], [26, -23]],
    // north to the science lab, between the station and the zoo pen beside it
    [[-35.4, 6.1], [-36, 0], [-35, -5], [-33.5, -8]],
    // down to the fishing pond
    [[31, 6.1], [31, 15.5]],
    pond ? [[0, 8], [0, 17], [7.6, 21], [7.6, 31], [0, 38], [0, 46]] : [[0, 8], [0, 46]],
    // on to the bridge to the play island
    [[0, 46], [0, BRIDGE.from + 1]],
    [[-4.7, -6.4], [-8, -14], [-8, -34], [0, -46], [0, -68]],
  ];
}
