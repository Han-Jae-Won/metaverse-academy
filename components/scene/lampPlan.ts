import { POND, STONE_RING } from "@/lib/mindGarden";
import type { Hall } from "@/lib/halls";
import { LANDMARKS, LANDMARK_RADIUS, REGIONS, ringRoads, viewDir, viewPoint, type Region } from "@/lib/landmarks";
import { ANIMALS, PEN_RADIUS, penCamera, penViewPoint } from "@/lib/animals";
import { CLUBHOUSE, GOLF_ENTRY, PARK_LANES, PITCH, TRAMPOLINES, inMaze } from "@/lib/park";
import { BRIDGE, HUBS, JETTY, PROMENADE_GAP, PROMENADE_R, clearOfTransit, coastR, distToSegment, villageLanes, zoneOf, type Vec2, type ZoneId } from "@/lib/world/map";
import { SURF_ENTRY } from "@/lib/sea";
import { TRACK_SPOTS } from "@/lib/dinoNest";
import { DINOSAURS, DINO_CLEARINGS } from "@/lib/dinosaurs";
import { BUILDINGS, CAMPFIRE_POS, FISHING_ENTRY, FISHING_POS, FISHING_RADIUS, LEMON_CART, NEWS_POS, ROBOT_POS, SHARE_ENTRY, SHARE_SHELF, STUDY_ZONE_POS, doorPoint, LIFE_POS, hasGarden, hasStands, hasNewsStand, hasYard, inGarden, inRelics } from "./layout";
import { BAND_ENTRY, BOOK_ENTRY, FESTIVAL_ENTRY, FUN_ENTRY, LAB_ENTRY, MY_HOUSE_ENTRY, PIZZA_ENTRY, RETRO_ENTRY, SOLIDS } from "./villagePlan";

/**
 * Where the street lamps stand.
 * grand: three lanterns, for squares. twin: two arched arms, for ring roads. crook: one lantern leaning over a lane.
 */
export type LampKind = "grand" | "twin" | "crook";
/** `yaw` turns the lamp's arms (local +x). */
export type Lamp = { x: number; z: number; kind: LampKind; yaw: number };

const LANE_OFFSET = 1.95;
/** Yaw that points local +x along a direction on the ground. */
const toward = (dx: number, dz: number) => Math.atan2(-dz, dx);
const far = (x: number, z: number, [px, pz]: Vec2, d: number) => Math.hypot(x - px, z - pz) > d;

/** Lamps beside bent lines, leaning over them. On lanes running east-west they stand on the north side, so they never hide the walker. */
function alongLanes(lines: Vec2[][], gap: number, free: (x: number, z: number) => boolean, north = -1): Lamp[] {
  const out: Lamp[] = [];
  let side = 1;
  for (const line of lines) {
    let next = gap * 0.45;
    let done = 0;
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [ux, uz] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
      for (; next < done + len; next += gap) {
        const s = next - done;
        const flat = Math.abs(ux) > Math.abs(uz);
        const first = flat ? (Math.sign(ux) * north) || 1 : (side = -side);
        // if one side is taken, try the other
        for (const e of [first, -first]) {
          const [nx, nz] = [-uz * e, ux * e];
          const x = a[0] + ux * s + nx * LANE_OFFSET;
          const z = a[1] + uz * s + nz * LANE_OFFSET;
          if (!free(x, z) || out.some((l) => !far(x, z, [l.x, l.z], gap * 0.55))) continue;
          if (!lines.every((l) => l.every((p, j) => !j || distToSegment(x, z, l[j - 1], p) > LANE_OFFSET - 0.25))) continue;
          out.push({ x, z, kind: "crook", yaw: toward(-nx, -nz) });
          break;
        }
      }
      done += len;
    }
  }
  return out;
}

function onRing([cx, cz]: Vec2, r: number, from: number, to: number, n: number, kind: LampKind): Lamp[] {
  return Array.from({ length: n }, (_, i) => {
    const a = ((from + ((to - from) * (i + 0.5)) / n) * Math.PI) / 180;
    return { x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r, kind, yaw: toward(-Math.sin(a), Math.cos(a)) };
  });
}

function villageLamps(hall: Hall): Lamp[] {
  const free = (x: number, z: number) =>
    Math.hypot(x, z) > 12 &&
    clearOfTransit(x, z, 0) &&
    SOLIDS.every(([sx, sz, r]) => far(x, z, [sx, sz], r + 0.6)) &&
    BUILDINGS.every((b) => {
      const door = doorPoint(b);
      const inside = Math.abs(x - b.pos[0]) < b.size[0] / 2 + 1 && Math.abs(z - b.pos[1]) < b.size[2] / 2 + 1;
      return !inside && distToSegment(x, z, [0, 0], door) > 2 && far(x, z, door, 2.4);
    }) &&
    far(x, z, STUDY_ZONE_POS, 5) &&
    far(x, z, CAMPFIRE_POS, 4.6) &&
    far(x, z, FISHING_POS, FISHING_RADIUS + 1) &&
    // the camera of someone fishing stands behind the deck
    distToSegment(x, z, FISHING_POS, [FISHING_ENTRY[0], FISHING_ENTRY[1] - 6]) > 3.5 &&
    far(x, z, RETRO_ENTRY, 2.4) &&
    // nothing between the reading tree and the camera of someone walking up to it
    far(x, z, BOOK_ENTRY, 8.5) &&
    far(x, z, MY_HOUSE_ENTRY, 2.4) &&
    far(x, z, PIZZA_ENTRY, 3) &&
    far(x, z, LAB_ENTRY, 5) &&
    far(x, z, SURF_ENTRY, 3) &&
    far(x, z, BAND_ENTRY, 3) &&
    far(x, z, FESTIVAL_ENTRY, 5) &&
    far(x, z, FUN_ENTRY, 4) &&
    far(x, z, [0, JETTY.to], 1.8) &&
    !(hasStands(hall) && !far(x, z, ROBOT_POS, 3)) &&
    !(hasNewsStand(hall) && !far(x, z, NEWS_POS, 3.4)) &&
    !(hall.kind === "math" && !far(x, z, LIFE_POS, 3.8)) &&
    !(hasYard(hall) && !far(x, z, POND, STONE_RING + 0.9)) &&
    !(hall.kind === "economy" && (!far(x, z, LEMON_CART, 3.6) || distToSegment(x, z, LEMON_CART, [LEMON_CART[0], LEMON_CART[1] + 8]) < 2.2)) &&
    !(hall.kind === "library" && (!far(x, z, SHARE_SHELF, 3) || !far(x, z, SHARE_ENTRY, 3))) &&
    !(hasGarden(hall) && inGarden(x, z, 0.8)) &&
    !(hall.kind === "history" && inRelics(x, z, 0.8)) &&
    !(hall.kind === "zoo" && ANIMALS.some((a) => !far(x, z, a.pen, PEN_RADIUS + 0.8) || !far(x, z, penViewPoint(a), 1.8) || distToSegment(x, z, a.pen, penCamera(a)) < 1.6));
  const lanes = villageLanes(hasYard(hall));
  // clear of the boards at the south side of the plaza
  const plaza = [22.5, 157.5, 202.5, 247.5, 292.5, 337.5].flatMap((d) => onRing([0, 0], 8.9, d, d, 1, "grand"));
  const ring = onRing([0, 0], PROMENADE_R + 2.2, PROMENADE_GAP[1] + 4, 360 + PROMENADE_GAP[0] - 2, 22, "twin").filter(
    (l) => free(l.x, l.z) && lanes.every((line) => line.every((p, i) => !i || distToSegment(l.x, l.z, line[i - 1], p) > 1.8)),
  );
  const paths = alongLanes(lanes, 9.5, (x, z) => free(x, z) && Math.abs(Math.hypot(x, z) - PROMENADE_R) > 2.6 && ring.every((l) => far(x, z, [l.x, l.z], 4)) && z < BRIDGE.from - 1);
  const bridge = [0, 1, 2].map((i): Lamp => {
    const e = i % 2 ? 1 : -1;
    return { x: e * (BRIDGE.half - 0.08), z: BRIDGE.from + ((BRIDGE.to - BRIDGE.from) * (2 * i + 2.5)) / 9, kind: "crook", yaw: toward(-e, 0) };
  });
  // either side of the fishing deck, leaning toward the water
  const pond = [-1, 1].map((e): Lamp => ({ x: FISHING_POS[0] + e * 5.4, z: FISHING_POS[1] - 6.2, kind: "crook", yaw: toward(-e, 1) }));
  return [...plaza, ...ring, ...paths, ...bridge, ...pond];
}

function parkLamps(): Lamp[] {
  const free = (x: number, z: number) =>
    z > BRIDGE.to + 2 &&
    TRAMPOLINES.every((t) => far(x, z, t, 3)) &&
    !inMaze(x, z, 0.8) &&
    far(x, z, GOLF_ENTRY, 2) &&
    !(Math.abs(x - CLUBHOUSE.pos[0]) < CLUBHOUSE.w / 2 + 1 && Math.abs(z - CLUBHOUSE.pos[1]) < CLUBHOUSE.d / 2 + 1) &&
    !(Math.abs(x - PITCH.pos[0]) < PITCH.halfX + 1.5 && Math.abs(z - PITCH.pos[1]) < PITCH.halfZ + 1);
  // the camera looks south on this island
  return alongLanes(PARK_LANES, 10, free, 1);
}

function continentLamps(region: Region): Lamp[] {
  const zone = zoneOf(region);
  const hubs = HUBS.filter((h) => h.zone === region);
  const sites = LANDMARKS.filter((l) => l.region === region).map((l) => {
    const v = viewPoint(l);
    const f = viewDir(l);
    // the view of the landmark, and the camera behind it, stay open
    return { at: l.pos, from: [v[0] + f[0] * 11, v[1] + f[1] * 11] as Vec2 };
  });
  const free = (x: number, z: number) =>
    clearOfTransit(x, z, 0) &&
    Math.hypot(x - zone.pos[0], z - zone.pos[1]) < coastR(zone, Math.atan2(z - zone.pos[1], x - zone.pos[0])) - 8 &&
    sites.every((s) => far(x, z, s.at, LANDMARK_RADIUS + 1) && distToSegment(x, z, s.at, s.from) > 2.2) &&
    hubs.every((h) => distToSegment(x, z, zone.pos, h.spot) > 1.7);
  const square = onRing(zone.pos, 9.7, 0, 360, 6, "grand");
  const rings = ringRoads(region).flatMap((r) => onRing(zone.pos, r + 2.1, 0, 360, Math.round((r * Math.PI * 2) / 14), "twin"));
  const placed = [...square, ...rings].filter((l) => free(l.x, l.z));
  const lanes = alongLanes(
    hubs.map((h) => [zone.pos, h.spot]),
    11,
    (x, z) => {
      const d = Math.hypot(x - zone.pos[0], z - zone.pos[1]);
      return d > 13 && ringRoads(region).every((r) => Math.abs(d - r) > 1.9) && free(x, z) && placed.every((l) => far(x, z, [l.x, l.z], 4));
    },
  );
  return [...placed, ...lanes];
}

function dinoLamps(): Lamp[] {
  const zone = zoneOf("dino");
  return alongLanes(
    [
      [
        [293, -241],
        [314, -256],
        [348, -255],
        [378.5, -282],
        [373.5, -306.5],
      ],
      [
        [314, -256],
        [311.5, -275],
        [319, -303],
        [327.5, -315.5],
      ],
      [
        [313, -237],
        [326, -223.5],
        [346, -211],
        [367, -221],
        [384, -238],
      ],
    ],
    16,
    (x, z) =>
      DINO_CLEARINGS.every(([cx, cz, r]) => !(Math.hypot(x - cx, z - cz) < r)) &&
      DINOSAURS.every((d) => far(x, z, d.view, 2.4) && far(x, z, d.home, d.id === "pteranodon" ? 4 : d.roam + 1)) &&
      TRACK_SPOTS.every((t) => far(x, z, t.at, 3)) &&
      clearOfTransit(x, z, 2) &&
      Math.hypot(x - zone.pos[0], z - zone.pos[1]) < coastR(zone, Math.atan2(z - zone.pos[1], x - zone.pos[0])) - 9,
  );
}

const cache = new Map<string, Lamp[]>();
/** Lamps of an island. The village differs per hall, because its buildings and lanes do. */
export function lampsOf(zone: ZoneId, hall?: Hall): Lamp[] {
  const key = zone === "village" ? `village:${hall?.id}` : zone;
  let list = cache.get(key);
  if (!list) {
    list =
      zone === "village"
        ? hall
          ? villageLamps(hall)
          : []
        : zone === "park"
          ? parkLamps()
          : zone === "dino"
            ? dinoLamps()
            : REGIONS.some((r) => r.id === zone)
              ? continentLamps(zone)
              : [];
    cache.set(key, list);
  }
  return list;
}

/** Keeps tree crowns out of the lanterns. */
export const clearOfLamps = (lamps: Lamp[], x: number, z: number, gap = 2.3) => lamps.every((l) => far(x, z, [l.x, l.z], gap));
