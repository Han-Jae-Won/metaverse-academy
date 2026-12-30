import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { useTsImports } from "./ts-imports.mjs";
import { CREATURES } from "./sculpt/list.mjs";

useTsImports();
const { ANIMALS } = await import("../lib/animals.ts");
const { DINOSAURS } = await import("../lib/dinosaurs.ts");
const { Rig, still, unpack } = await import("../components/scene/creature.ts");

const file = (name) => new URL(`../public/creatures/${name}.bin`, import.meta.url);
const read = (name) => {
  const b = readFileSync(file(name));
  return unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};

test("every animal and dinosaur has its two sculpted files", () => {
  for (const { id } of [...ANIMALS, ...DINOSAURS]) {
    assert.ok(CREATURES[id], `${id} is not in scripts/sculpt/list.mjs`);
    for (const name of [id, `${id}-far`]) assert.ok(existsSync(file(name)), `${name}: run node scripts/sculpt/build.mjs ${id}`);
  }
  for (const id of ["penguin", "flamingo", "seal"]) assert.ok(existsSync(file(`${id}-baby`)) && existsSync(file(`${id}-baby-far`)), id);
});

test("near and far meshes share one skeleton, the far one is much lighter, and both stand on the ground", () => {
  for (const name of Object.keys(CREATURES)) {
    const [near, far] = [read(name), read(`${name}-far`)];
    assert.deepEqual(near.bones, far.bones, name);
    assert.ok(near.geo.index.count > far.geo.index.count * 1.5, `${name} far is not lighter`);
    assert.ok(near.geo.index.count / 3 < 32000, `${name} is too heavy: ${near.geo.index.count / 3}`);
    near.geo.computeBoundingBox();
    if (name !== "pteranodon") assert.ok(Math.abs(near.geo.boundingBox.min.y) < 0.12, `${name} stands at ${near.geo.boundingBox.min.y}`);
  }
});

test("poses keep every bone in place: no broken numbers when walking, lying, sitting or grazing", () => {
  for (const name of Object.keys(CREATURES)) {
    const rig = new Rig(read(`${name}-far`));
    assert.ok(rig.strideLength > 0, name);
    for (const p of [{ walk: 1, stride: 0.1 }, { walk: 1, stride: 0.8 }, { fold: 1 }, { sit: 1 }, { headX: rig.graze, mouth: 1 }]) {
      rig.pose({ ...still(), ...p }, 1.3);
      rig.mesh.updateMatrixWorld(true);
      for (const b of rig.mesh.skeleton.bones) assert.ok(b.matrixWorld.elements.every(Number.isFinite), `${name} ${JSON.stringify(p)} ${b.name}`);
    }
  }
});
