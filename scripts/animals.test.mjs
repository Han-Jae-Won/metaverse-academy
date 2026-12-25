import assert from "node:assert/strict";
import test from "node:test";
import { ANIMAL_HOMES, ANIMAL_TRAITS, REST, newAnimal, stepAnimal, stepLine } from "../lib/animalNpcs.ts";
import { onLand } from "../lib/world/map.ts";

const open = (x, z) => [x, z];
const DT = 1 / 30;
const far = { x: 500, z: 500 };
/** Run for some seconds; returns how many meetings started and the modes seen. */
function run(s, spec, seconds, me, free = true, each = () => {}) {
  let meets = 0;
  const modes = new Set();
  for (let i = 0; i < seconds / DT; i++) {
    if (stepAnimal(s, spec, DT, { me, free, block: open })) meets++;
    modes.add(s.mode);
    each(s);
  }
  return { meets, modes };
}

test("ids are unique and every home is on dry land", () => {
  assert.equal(new Set(ANIMAL_HOMES.map((a) => a.id)).size, ANIMAL_HOMES.length);
  for (const { id, home, roam } of ANIMAL_HOMES)
    for (let a = 0; a < 6.28; a += 0.4) assert.ok(onLand(home[0] + Math.cos(a) * roam, home[1] + Math.sin(a) * roam), id);
});

test("alone, animals stay around home", () => {
  for (const spec of ANIMAL_HOMES) {
    const { meets } = run(newAnimal(spec), spec, 120, far, true, (s) =>
      assert.ok(Math.hypot(s.x - spec.home[0], s.z - spec.home[1]) <= spec.roam + 0.01, spec.id),
    );
    assert.equal(meets, 0);
  }
});

test("each animal meets you once, and again only after you leave and come back", () => {
  for (const spec of ANIMAL_HOMES) {
    const k = ANIMAL_TRAITS[spec.kind];
    const s = newAnimal(spec);
    const me = { x: spec.home[0] + k.notice - 0.5, z: spec.home[1] };
    const first = run(s, spec, 60, me);
    assert.equal(first.meets, 1, spec.id);
    assert.equal(first.modes.has("follow"), k.follow > 0, spec.id);
    run(s, spec, REST + 40, far);
    assert.ok(run(s, spec, 60, { x: s.x + 2, z: s.z }).meets === 1, `${spec.id} again`);
  }
});

test("nobody comes over while you are busy", () => {
  const spec = ANIMAL_HOMES[0];
  assert.equal(run(newAnimal(spec), spec, 30, { x: spec.home[0] + 2, z: spec.home[1] }, false).meets, 0);
});

test("ducklings keep their place in line", () => {
  const line = [1, 2, 3].map((i) => ({ x: 0, z: -i, h: 0 }));
  for (let i = 0; i < 300; i++) stepLine(line, { x: i * 0.05, z: 0 }, 0.8);
  let lead = { x: 299 * 0.05, z: 0 };
  for (const c of line) {
    assert.ok(Math.hypot(lead.x - c.x, lead.z - c.z) <= 0.801);
    lead = c;
  }
});
