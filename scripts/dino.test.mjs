import test from "node:test";
import assert from "node:assert/strict";
import {
  DINO_LANES,
  DINOBOOK_ENTRY,
  GEYSERS,
  NEST_ENTRY,
  DINOSAURS,
  DINO_ARRIVAL,
  DINO_CAMP_POS,
  FOSSILS,
  FOSSIL_ENTRY,
  LAGOON_POS,
  VOLCANO_POS,
  applyDigTool,
  createDigBoard,
  dinoCollision,
  isDigComplete,
} from "../lib/dinosaurs.ts";
import { BABIES, CARES, CARE_STEPS, PRINTS, TRACKS_A_DAY, TRACK_SPOTS, careSteps, eggOf, tracksOf } from "../lib/dinoNest.ts";
import { clearOfTransit, distToSegment, onLand, zoneAt } from "../lib/world/map.ts";

test("every dinosaur territory, viewing deck and base camp spot stands on Dinosaur Island clear of the airport", () => {
  assert.equal(DINOSAURS.length, 17);
  const ids = new Set(DINOSAURS.map((d) => d.id));
  assert.equal(ids.size, 17);

  for (const spot of [DINO_ARRIVAL, DINO_CAMP_POS, FOSSIL_ENTRY, DINOBOOK_ENTRY, NEST_ENTRY, VOLCANO_POS, LAGOON_POS]) {
    assert.equal(zoneAt(spot[0], spot[1]).id, "dino");
    assert.ok(onLand(spot[0], spot[1]), `onLand ${spot}`);
    assert.ok(clearOfTransit(spot[0], spot[1], 4), `clearOfTransit ${spot}`);
  }

  for (const d of DINOSAURS) {
    assert.equal(zoneAt(d.home[0], d.home[1]).id, "dino", d.id);
    assert.equal(zoneAt(d.view[0], d.view[1]).id, "dino", d.id);
    assert.ok(onLand(d.home[0], d.home[1]), `${d.id} home onLand`);
    assert.ok(onLand(d.view[0], d.view[1]), `${d.id} view onLand`);
    assert.ok(clearOfTransit(d.home[0], d.home[1], 3), `${d.id} home transit`);
    assert.ok(clearOfTransit(d.view[0], d.view[1], 3), `${d.id} view transit`);
    // collision check: viewing deck is outside volcano, deep lagoon and base camp solid circles
    const pushed = dinoCollision(d.view[0], d.view[1], 0.5);
    assert.ok(Math.hypot(pushed[0] - d.view[0], pushed[1] - d.view[1]) < 0.01, `${d.id} view clear of solids`);
    assert.ok(d.facts.length >= 3 && d.sentences.length >= 2);
    assert.ok(d.quiz.answer >= 0 && d.quiz.answer < d.quiz.choices.length);
  }
});

test("dinoCollision keeps walkers out of the volcano and deep lagoon", () => {
  const fromVolcano = dinoCollision(VOLCANO_POS[0] + 1, VOLCANO_POS[1], 0.5);
  assert.ok(Math.hypot(fromVolcano[0] - VOLCANO_POS[0], fromVolcano[1] - VOLCANO_POS[1]) >= 13.99);
  const fromLagoon = dinoCollision(LAGOON_POS[0], LAGOON_POS[1] + 1, 0.5);
  assert.ok(Math.hypot(fromLagoon[0] - LAGOON_POS[0], fromLagoon[1] - LAGOON_POS[1]) >= 10.2);
});

test("every fossil specimen can be excavated with chisel and brush", () => {
  assert.equal(FOSSILS.length, 6);
  for (const f of FOSSILS) {
    let board = createDigBoard(f.id, 42);
    assert.equal(isDigComplete(board), false);
    for (let idx = 0; idx < board.layers.length; idx++) {
      if (!board.hasFossil[idx]) continue;
      board = applyDigTool(board, idx, "chisel");
      board = applyDigTool(board, idx, "brush");
    }
    assert.equal(isDigComplete(board), true, f.id);
    assert.ok(board.moves > 0);
  }
});

const hold = (d) => (d.id === "pteranodon" ? 4 : d.roam);

test("territories do not run into one another, the lanes stay walkable", () => {
  for (const a of DINOSAURS)
    for (const b of DINOSAURS)
      if (a.id < b.id) assert.ok(Math.hypot(a.home[0] - b.home[0], a.home[1] - b.home[1]) > hold(a) + hold(b), `${a.id} and ${b.id}`);
  for (const line of DINO_LANES)
    for (const [x, z] of line) {
      assert.ok(onLand(x, z), `lane ${x},${z}`);
      const [px, pz] = dinoCollision(x, z, 0.5);
      if (x === 314 && z === -256) continue; // lanes meet at base camp
      assert.ok(Math.hypot(px - x, pz - z) < 0.01, `lane corner in a solid ${x},${z}`);
    }
});

test("footprints lie on open ground you can reach, apart from every other ring", () => {
  const rings = [NEST_ENTRY, FOSSIL_ENTRY, DINOBOOK_ENTRY, ...DINOSAURS.map((d) => d.view)];
  TRACK_SPOTS.forEach(({ at: [x, z] }, i) => {
    const name = `spot ${i} (${x},${z})`;
    assert.equal(zoneAt(x, z).id, "dino", name);
    assert.ok(onLand(x, z) && clearOfTransit(x, z, 3), name);
    assert.deepEqual(dinoCollision(x, z, 0.5), [x, z], name);
    for (const r of rings) assert.ok(Math.hypot(r[0] - x, r[1] - z) > 5.2, `${name} near ring ${r}`);
    for (const d of DINOSAURS) assert.ok(Math.hypot(d.home[0] - x, d.home[1] - z) > hold(d) + 2, `${name} in ${d.id}`);
    for (const g of GEYSERS) assert.ok(Math.hypot(g[0] - x, g[1] - z) > g[2] + 3, `${name} in geyser`);
    const lane = Math.min(...DINO_LANES.flatMap((l) => l.slice(1).map((p, k) => distToSegment(x, z, l[k], p))));
    assert.ok(lane < 14, `${name} is ${lane.toFixed(1)} from a lane`);
  });
});

test("each day has five footprints by different dinosaurs, the same for everyone", () => {
  const days = Array.from({ length: 60 }, (_, i) => `2027-0${1 + (i % 9)}-${10 + (i % 18)}`);
  const seen = new Set();
  for (const day of days) {
    const list = tracksOf(day);
    assert.equal(list.length, TRACKS_A_DAY);
    assert.equal(new Set(list.map((t) => t.maker)).size, TRACKS_A_DAY);
    assert.equal(new Set(list.map((t) => t.at.join())).size, TRACKS_A_DAY);
    for (const t of list) {
      seen.add(t.maker);
      assert.equal(new Set(t.choices).size, 3);
      assert.ok(t.choices.includes(t.maker));
      assert.ok(t.choices.every((id) => DINOSAURS.some((d) => d.id === id)));
    }
  }
  assert.equal(seen.size, PRINTS.length);
});

test("eggs: three different cares, and never a baby you have until all are met", () => {
  for (let seed = 0; seed < 200; seed++) {
    const steps = careSteps(seed);
    assert.equal(new Set(steps.map((s) => s.care.en)).size, CARE_STEPS);
    for (const s of steps) {
      assert.equal(new Set(s.choices.map((c) => c.en)).size, 3);
      assert.ok(s.choices.includes(s.care) && CARES.includes(s.care));
    }
  }
  const got = [];
  for (let i = 0; i < BABIES.length; i++) {
    const egg = eggOf(`2027-03-${10 + i}`, got);
    assert.ok(!got.includes(egg.id));
    got.push(egg.id);
  }
  assert.ok(eggOf("2027-04-01", got));
});
