import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const { PLACES, bedOf, circlesOf, groundAt, heardNow, placeAt, roomFor } = await import("../lib/soundPlaces.ts");
const { ZONES, HUBS } = await import("../lib/world/map.ts");
const { ANIMALS } = await import("../lib/animals.ts");

const dir = new URL("../public/sounds/", import.meta.url);
const free = { hidden: false, speaking: false, ambient: false, studying: false, panel: null, notes: false, fireworks: false };
const walker = { x: 0, z: 13, kind: "course", ride: null, sailing: false, panel: null, fire: false };

test("쓰는 소리 파일은 모두 있고, 안 쓰는 파일은 없고, 출처가 적혀 있다", () => {
  const used = new Set(["grass", "stone", "sand", "wood"].map((g) => `step-${g}`));
  for (const p of Object.values(PLACES)) for (const c of [p.bed, p.night, ...(p.spots ?? []).map((s) => s.clip)]) if (c) used.add(c);
  const credits = readFileSync(new URL("CREDITS.md", dir), "utf8");
  for (const c of used) {
    assert.ok(existsSync(new URL(`${c}.mp3`, dir)), c);
    assert.ok(credits.includes(`\`${c}\``), `CREDITS.md: ${c}`);
  }
  for (const f of readdirSync(dir)) if (f.endsWith(".mp3")) assert.ok(used.has(f.slice(0, -4)), f);
});

test("짧은 소리가 있는 곳은 간격도 정해져 있다", () => {
  for (const [id, p] of Object.entries(PLACES)) {
    assert.equal(!!p.spots, !!p.every, id);
    if (p.every) assert.ok(p.every[0] >= 3 && p.every[1] > p.every[0], id);
  }
});

test("장소 한가운데에서는 그 장소 소리가 난다", () => {
  const seen = new Set();
  for (const kind of ["course", "zoo", "meditation"]) for (const c of circlesOf(kind)) seen.add(placeAt(...c.at, kind).id);
  for (const id of ["fountain", "campfire", "pond", "market", "fair", "windmill", "pizza", "books", "lab", "retro", "station", "airport", "garden", "zoo", "lion"]) assert.ok(seen.has(id), id);
  for (const h of HUBS) assert.equal(placeAt(...h.spot, "course").id, h.kind);
  for (const a of ANIMALS) assert.match(placeAt(...a.pen, "zoo").id, /zoo|lion/);
  for (const z of ZONES.slice(1)) assert.equal(placeAt(...z.pos, "course").id, z.id);
  assert.equal(placeAt(0, 13, "course").id, "village");
  assert.equal(placeAt(20, -80, "course").id, "beach");
});

test("경계에 서 있어도 소리가 오락가락하지 않는다", () => {
  const edge = circlesOf("course").find((c) => c.id === "fountain");
  // just outside the circle: silent when coming, still sounding when leaving
  const x = edge.r * 1.05;
  assert.notEqual(placeAt(-x, 0, "course").id, "fountain");
  assert.equal(placeAt(-x, 0, "course", "fountain").id, "fountain");
});

test("탈것, 서핑, 스노클링, 바다 수영, 배, 불멍은 어디서나 그 소리만 난다", () => {
  for (const ride of ["train", "plane", "heli", "balloon", "ship", "car"]) assert.equal(heardNow({ ...walker, ride }).id, ride);
  assert.equal(heardNow({ ...walker, panel: "surf" }).id, "surf");
  assert.equal(heardNow({ ...walker, panel: "swim" }).id, "surf");
  assert.equal(heardNow({ ...walker, panel: "snorkel" }).id, "snorkel");
  assert.equal(heardNow({ ...walker, sailing: true }).id, "boat");
  assert.equal(heardNow({ ...walker, fire: true }).id, "campfire");
});

test("듣고 녹음하고 집중할 때는 조용하다", () => {
  assert.equal(roomFor(free), 1);
  for (const k of ["hidden", "speaking", "ambient", "studying"]) assert.equal(roomFor({ ...free, [k]: true }), 0, k);
  for (const panel of ["course", "books", "band", "sound", "breath", "animal:lion", "zoobook", "pizza", "games", "reefbook", "cleanup", "dinobook", "fossil"]) assert.equal(roomFor({ ...free, panel }), 0, panel);
  for (const panel of ["fishing", "golf:3", "surf", "swim", "snorkel", "landmark:eiffel", "dino:trex"]) assert.ok(roomFor({ ...free, panel }) > 0, panel);
  assert.equal(roomFor({ ...free, panel: "fishing", speaking: true }), 0);
  assert.equal(roomFor({ ...free, panel: "snorkel", speaking: true }), 0);
  assert.ok(roomFor({ ...free, notes: true }) < 0.2);
  assert.ok(roomFor({ ...free, fireworks: true }) < 0.5);
});

test("밤에는 새 대신 풀벌레", () => {
  assert.equal(bedOf("village", false), "village-day");
  assert.equal(bedOf("village", true), "night");
  assert.equal(bedOf("fountain", true), "fountain");
});

test("발소리는 바닥을 따라간다", () => {
  assert.equal(groundAt(0, 5), "stone");
  assert.equal(groundAt(0, 80), "wood");
  assert.equal(groundAt(0, -78), "wood");
  assert.equal(groundAt(20, -72), "sand");
  assert.equal(groundAt(15, 20), "grass");
});
