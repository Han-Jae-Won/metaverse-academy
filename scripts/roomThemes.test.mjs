import test from "node:test";
import assert from "node:assert/strict";
import { ROOM_ITEMS, SURFACES } from "../lib/room.ts";
import { ROOM_THEMES, THEME_GOAL, themeProgress } from "../lib/roomThemes.ts";

const validRefs = new Set([
  ...ROOM_ITEMS.map((i) => i.value),
  ...SURFACES.map((s) => `${s.kind}:${s.value}`),
]);

test("six room themes exist and every referenced item or surface is valid", () => {
  assert.equal(ROOM_THEMES.length, 6);
  for (const theme of ROOM_THEMES) {
    assert.ok(theme.items.length >= THEME_GOAL, `${theme.id} has at least ${THEME_GOAL} items`);
    for (const ref of theme.items) {
      assert.ok(validRefs.has(ref), `${theme.id} references unknown item: ${ref}`);
    }
  }
});

test("placing 3 matching items marks the theme complete", () => {
  const study = ROOM_THEMES.find((t) => t.id === "cozy-study");
  const notDone = themeProgress(study, { items: ["desk", "bookshelf"], paper: "cream", floor: "oak" });
  assert.equal(notDone.count, 2);
  assert.equal(notDone.done, false);

  const done = themeProgress(study, { items: ["desk", "bookshelf", "lamp"], paper: "cream", floor: "oak" });
  assert.equal(done.count, 3);
  assert.equal(done.done, true);
});
