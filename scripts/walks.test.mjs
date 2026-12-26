import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { WALKS, nextStop, walkComplete, walkCount, walkWith } from "../lib/walks.ts";

/** Landmark ids as they are written in the data files (the modules themselves need the bundler's import paths). */
const ids = new Set([
  ...[...readFileSync("lib/landmarks.ts", "utf8").matchAll(/^    id: "([a-z0-9]+)"/gm)].map((m) => m[1]),
  ...["asia", "europe", "africa", "namerica", "samerica", "oceania"].flatMap((f) => [...readFileSync(`lib/world/${f}.ts`, "utf8").matchAll(/^    "([a-z0-9]+)", "/gm)].map((m) => m[1])),
]);

test("six walks of three real places, and no place is in two walks", () => {
  assert.equal(ids.size, 114);
  assert.equal(WALKS.length, 6);
  const stops = WALKS.flatMap((w) => w.stops.map((s) => s.id));
  assert.equal(new Set(stops).size, 18);
  for (const id of stops) assert.ok(ids.has(id), id);
  assert.equal(new Set(WALKS.map((w) => w.id)).size, 6);
  for (const w of WALKS) assert.equal(w.stops.length, 3);
});

test("the next stop is the first one without a stamp after where you stand", () => {
  const paris = walkWith("louvre");
  assert.equal(paris.id, "paris");
  assert.equal(nextStop(paris, []).id, "eiffel");
  assert.equal(nextStop(paris, ["louvre"], "louvre").id, "arc");
  assert.equal(nextStop(paris, ["louvre", "arc"], "arc").id, "eiffel");
  assert.equal(nextStop(paris, ["eiffel", "louvre", "arc"], "arc"), null);
  assert.equal(walkCount(paris, ["eiffel", "pisa"]), 1);
  assert.ok(walkComplete(paris, ["arc", "eiffel", "louvre"]));
});
