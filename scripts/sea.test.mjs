import test from "node:test";
import assert from "node:assert/strict";
import {
  BERTH,
  BOARD,
  BOTTLE_COUNT,
  CLEANUP_ENTRY,
  DEBRIS_COUNT,
  DEBRIS_KINDS,
  LETTERS,
  SHELL_COUNT,
  SHELL_KINDS,
  SNORKEL_ENTRY,
  SNORKEL_SPOT,
  SURF_ENTRY,
  SURF_SPOT,
  SWIM_ENTRY,
  SWIM_SPOT,
  WHALE_COUNT,
  WHALE_SPECIES,
  bottlesOf,
  debrisOf,
  keepAfloat,
  landing,
  shellsOf,
  stepBoat,
  whalesOf,
} from "../lib/sea.ts";
import { JETTY, ZONES, clampToLand, offshore, onLand } from "../lib/world/map.ts";
import { RIDE_SECONDS, heightOf, newRide, stepRide, surfStars } from "../lib/surf.ts";
import { LAGOON_R, OBSERVE_REACH, REEF_CREATURES, nearestCreature, newSnorkel, reefBookCount, stepSnorkel } from "../lib/reef.ts";
import { GATE_COUNT, SWEET_FROM, SWEET_TO, newSwim, stepSwim, strokeSwim, swimStars } from "../lib/swim.ts";

function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

test("you can walk out on the jetty and reach every beach activity station", () => {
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
  for (const spot of [BOARD, SURF_ENTRY, SNORKEL_ENTRY, SWIM_ENTRY, CLEANUP_ENTRY]) {
    assert.ok(onLand(...spot), `beach entry off land: ${spot}`);
  }
  for (const seaSpot of [SURF_SPOT, SNORKEL_SPOT, SWIM_SPOT]) {
    assert.ok(offshore(...seaSpot) > 80, `sea spot too close to shore: ${seaSpot}`);
    assert.deepEqual(keepAfloat(...seaSpot), seaSpot);
    assert.equal(landing(...seaSpot), null);
  }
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
});

test("bottles, whale spots, ocean debris and beach shells spawn cleanly every day", () => {
  for (let d = 1; d <= 60; d++) {
    const day = `2027-02-${d}`;
    const bottles = bottlesOf(day);
    const whales = whalesOf(day);
    const debris = debrisOf(day);
    const shells = shellsOf(day);

    assert.equal(bottles.length, BOTTLE_COUNT);
    assert.equal(new Set(bottles.map((b) => b.letter.en)).size, BOTTLE_COUNT);
    assert.equal(whales.length, WHALE_COUNT);
    assert.equal(debris.length, DEBRIS_COUNT);
    assert.equal(shells.length, SHELL_COUNT);

    for (const { at } of bottles) {
      assert.ok(offshore(...at) >= 14);
      assert.deepEqual(keepAfloat(...at), at);
    }
    for (const { at } of whales) {
      assert.ok(offshore(...at) >= 18);
      assert.deepEqual(keepAfloat(...at), at);
    }
    for (const { at } of debris) {
      assert.ok(offshore(...at) >= 14);
      assert.deepEqual(keepAfloat(...at), at);
    }
    for (const { at } of shells) {
      assert.ok(onLand(...at), `shell off land at ${at}`);
      assert.ok(offshore(...at) < -1.6 && offshore(...at) >= -6.3, `shell not on sandy shore: ${offshore(...at)}`);
    }
  }
  assert.ok(LETTERS.every((l) => l.en && l.ko));
  assert.ok(WHALE_SPECIES.every((w) => w.sentence.en && w.sentence.ko && w.fact));
  assert.ok(DEBRIS_KINDS.every((k) => k.sentence.en && k.sentence.ko));
  assert.ok(SHELL_KINDS.every((k) => k.sentence.en && k.sentence.ko && k.note));
});

test("snorkeling: a swimmer can glide to and observe all 10 coral reef species", () => {
  assert.equal(new Set(REEF_CREATURES.map((c) => c.id)).size, 10);
  const s = newSnorkel();
  const reef = {};
  for (const target of REEF_CREATURES) {
    s.goalCreature = target.id;
    let observed = false;
    for (let step = 0; step < 60 * 12; step++) {
      stepSnorkel(s, 0, 0, 1 / 30);
      assert.ok(Math.hypot(s.x, s.z) <= LAGOON_R + 0.01);
      const near = nearestCreature(s);
      if (near.creature.id === target.id && near.dist <= OBSERVE_REACH) {
        reef[target.id] = 1;
        observed = true;
        break;
      }
    }
    assert.ok(observed, `could not reach ${target.id}`);
  }
  assert.equal(reefBookCount(reef), REEF_CREATURES.length);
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

test("sea buoy swim race rewards rhythmic strokes and gate steering", () => {
  const runSwim = (seed, mode) => {
    const r = newSwim(seeded(seed));
    let mashClock = 0;
    while (!r.over) {
      let dir = 0;
      if (mode !== "idle") {
        const nextGate = r.gates.find((g) => !g.passed && !g.missed);
        const cur = r.hazards.find((h) => !h.hit && h.kind === "current" && h.z > r.z && (!nextGate || h.z < nextGate.z - 4));
        const goalX = cur ? cur.x : nextGate ? nextGate.x : 0;
        dir = Math.max(-1, Math.min(1, (goalX - r.x) * 0.9));
      }
      if (mode === "rhythm" && r.cycle >= (SWEET_FROM + SWEET_TO) / 2) strokeSwim(r);
      if (mode === "mash" && (mashClock += 1 / 60) > 0.18) {
        mashClock = 0;
        strokeSwim(r);
      }
      stepSwim(r, dir, 1 / 60);
    }
    return r;
  };
  const rhythm = Array.from({ length: 30 }, (_, i) => runSwim(i * 97 + 13, "rhythm"));
  const mash = Array.from({ length: 30 }, (_, i) => runSwim(i * 97 + 13, "mash"));
  const idle = Array.from({ length: 30 }, (_, i) => runSwim(i * 97 + 13, "idle"));

  assert.ok(rhythm.every((r) => r.finished && r.gatesPassed === GATE_COUNT));
  assert.ok(mean(rhythm.map((r) => swimStars(r.score))) >= 2.7);
  assert.ok(mash.every((r) => r.finished));
  assert.ok(mean(rhythm.map((r) => r.score)) > mean(mash.map((r) => r.score)));
  assert.ok(mean(idle.map((r) => swimStars(r.score))) < 0.5);
});
