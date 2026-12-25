import test from "node:test";
import assert from "node:assert/strict";
import { BERTH, BOARD, BOTTLE_COUNT, LETTERS, SURF_ENTRY, SURF_SPOT, bottlesOf, keepAfloat, landing, stepBoat } from "../lib/sea.ts";
import { JETTY, ZONES, clampToLand, offshore, onLand } from "../lib/world/map.ts";
import { RIDE_SECONDS, heightOf, newRide, stepRide, surfStars } from "../lib/surf.ts";

function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

test("you can walk out on the jetty, and not off it", () => {
  let p = [0.4, -66];
  while (p[1] > JETTY.from + 0.8) {
    const q = clampToLand(p[0], p[1] - 0.3);
    assert.ok(q[1] < p[1] - 0.2, `stuck at ${p}`);
    assert.ok(onLand(...q), `in the sea at ${q}`);
    p = q;
  }
  const end = clampToLand(0, JETTY.from - 0.5);
  assert.ok(end[1] >= JETTY.from, `${end}`);
  assert.ok(Math.abs(clampToLand(2.4, -80)[0]) < JETTY.half);
  assert.ok(onLand(...BOARD) && onLand(...SURF_ENTRY));
});

test("the boat never runs aground, however it is steered", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const rnd = seeded(seed * 7919);
    const b = { ...BERTH };
    let helm = { turn: 0, go: 1, fast: true };
    for (let i = 0; i < 6000; i++) {
      if (i % 40 === 0) helm = { turn: rnd() * 2 - 1, go: rnd() < 0.85 ? 1 : -1, fast: rnd() < 0.7 };
      stepBoat(b, helm, 1 / 20);
      assert.ok(Number.isFinite(b.x + b.z + b.yaw + b.v));
      assert.ok(offshore(b.x, b.z) > 2, `aground at ${b.x},${b.z}`);
    }
  }
});

test("every island can be reached by boat, and you step out on land", () => {
  for (const zone of ZONES) {
    const b = { ...BERTH };
    let spot = null;
    // the play island lies behind the village, so sail round first
    let round = zone.id === "park";
    for (let i = 0; i < 20 * 180 && !(spot && spot.zone.id === zone.id && spot.at !== BOARD); i++) {
      const goal = round ? (b.z < -60 && b.x < 90 ? [100, -90] : [110, 90]) : zone.pos;
      if (Math.hypot(b.x - 110, b.z - 90) < 12) round = false;
      const to = Math.atan2(goal[0] - b.x, goal[1] - b.z);
      const off = Math.atan2(Math.sin(to - b.yaw), Math.cos(to - b.yaw));
      stepBoat(b, { turn: Math.max(-1, Math.min(1, -off * 2)), go: 1, fast: true }, 1 / 20);
      spot = landing(b.x, b.z);
    }
    // the village is where you start, so it is reached at once
    assert.equal(spot?.zone.id, zone.id, zone.id);
    assert.ok(onLand(...spot.at), zone.id);
  }
  assert.equal(landing(...SURF_SPOT), null);
});

test("eight bottles a day, all in open water with different letters", () => {
  for (let d = 1; d <= 60; d++) {
    const list = bottlesOf(`2027-02-${d}`);
    assert.equal(list.length, BOTTLE_COUNT);
    assert.equal(new Set(list.map((b) => b.letter.en)).size, BOTTLE_COUNT);
    for (const { at } of list) {
      assert.ok(offshore(...at) >= 14);
      assert.deepEqual(keepAfloat(...at), at);
    }
  }
  assert.ok(LETTERS.every((l) => l.en && l.ko));
});

/** Rides a wave looking at what comes next, reacting `late` seconds behind. */
function surf(seed, late, pick) {
  const rnd = seeded(seed);
  const r = newRide();
  const dt = 1 / 60;
  const seen = [];
  while (!r.over) {
    seen.push(pick(r));
    stepRide(r, seen[Math.max(0, seen.length - 1 - Math.round(late / dt))], dt, rnd);
    assert.ok(heightOf(r) >= 0 && heightOf(r) < 1.7);
  }
  return r;
}
const steer = (r) => {
  const next = r.things.filter((o) => !o.hit && o.x > -0.5).sort((a, b) => a.x - b.x)[0];
  let want = 0.5;
  if (next) want = next.kind === "buoy" ? (next.h < 0.5 ? 0.8 : 0.2) : next.h;
  if (next?.kind === "big") {
    // swing low first, then climb hard to leave the lip as it arrives
    const eta = next.x / r.speed;
    return eta < 1.45;
  }
  return r.h + r.vh * 0.45 < want;
};
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

test("a ride rewards steering, and doing nothing or only holding does not", () => {
  const runs = (late, pick) => Array.from({ length: 60 }, (_, i) => surf(i * 131 + 17, late, pick));
  const good = runs(0.12, steer);
  const slow = runs(0.3, steer);
  const idle = runs(0, () => false);
  const held = runs(0, () => true);
  assert.ok(mean(good.map((r) => surfStars(r.score))) > 2.2);
  assert.ok(mean(slow.map((r) => surfStars(r.score))) > 1.3);
  assert.ok(mean(idle.map((r) => surfStars(r.score))) < 0.6);
  assert.ok(mean(held.map((r) => surfStars(r.score))) < 1.2);
  assert.ok(good.every((r) => r.t <= RIDE_SECONDS + 0.1));
});
