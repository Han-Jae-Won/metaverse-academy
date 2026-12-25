import assert from "node:assert/strict";
import test from "node:test";
import { GESTURES, REST, newIdle, stepIdle } from "../lib/idle.ts";
import { SCENES, pickScene, seasonOf } from "../lib/randomScenes.ts";

test("scenes fit the time of day and do not repeat the last two", () => {
  for (const phase of ["morning", "day", "sunset", "night"]) {
    let recent = [];
    for (let i = 0; i < 300; i++) {
      const id = pickScene(phase, recent);
      assert.ok(SCENES[id] === "always" || SCENES[id].includes(phase), `${id} at ${phase}`);
      assert.ok(!recent.includes(id));
      recent = [id, ...recent].slice(0, 2);
    }
  }
});

test("every month has a season", () => {
  assert.deepEqual([12, 1, 2].map(seasonOf), ["winter", "winter", "winter"]);
  assert.deepEqual([3, 6, 9].map(seasonOf), ["spring", "summer", "autumn"]);
});

test("gestures play while standing and stop quickly when walking", () => {
  const s = newIdle("player");
  const out = { ...REST };
  const seen = new Set();
  for (let i = 0; i < 60 * 600; i++) {
    stepIdle(s, 1 / 60, true, "player", out);
    if (s.name) seen.add(s.name);
  }
  assert.equal(seen.size, Object.keys(GESTURES).length);
  while (!s.name || s.weight < 1) stepIdle(s, 1 / 60, true, "player", out);
  for (let i = 0; i < 10; i++) stepIdle(s, 1 / 60, false, "player", out);
  assert.equal(s.name, null);
  assert.deepEqual(out, { ...REST });
  for (let i = 0; i < 60 * 60; i++) stepIdle(s, 1 / 60, false, "player", out);
  assert.equal(s.name, null);
});
