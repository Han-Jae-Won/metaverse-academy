import test from "node:test";
import assert from "node:assert/strict";
import {
  DINOBOOK_ENTRY,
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
import { clearOfTransit, onLand, zoneAt } from "../lib/world/map.ts";

test("every dinosaur territory, viewing deck and base camp spot stands on Dinosaur Island clear of the airport", () => {
  assert.equal(DINOSAURS.length, 8);
  const ids = new Set(DINOSAURS.map((d) => d.id));
  assert.equal(ids.size, 8);

  for (const spot of [DINO_ARRIVAL, DINO_CAMP_POS, FOSSIL_ENTRY, DINOBOOK_ENTRY, VOLCANO_POS, LAGOON_POS]) {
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
