import test from "node:test";
import assert from "node:assert/strict";
import { ROOM_ITEMS, SURFACES, arrange, cellsOf, decodeRoomData, encodeRoomData, fits, nearestFit, readSpot, roomItem, standAt, writeSpot, COLS, ROWS } from "../lib/room.ts";
import { mergeSaves } from "../lib/account/merge.ts";

const all = ROOM_ITEMS.map((i) => i.value);
const standing = ROOM_ITEMS.filter((i) => i.layer !== "desk");
const sound = (placed) => placed.every((p) => fits(p.item, p, placed.filter((o) => o !== p)));

test("everything in the shop fits in the room at once, at its first place", () => {
  const { placed, onDesk } = arrange(all, {});
  assert.equal(placed.length, standing.length);
  assert.equal(onDesk.length, ROOM_ITEMS.length - standing.length);
  assert.ok(sound(placed));
  const moved = placed.filter((p) => p.x !== p.item.at[0] || p.z !== p.item.at[1] || p.r !== p.item.at[2]).map((p) => p.item.value);
  assert.deepEqual(moved, []);
});

test("ids are unique, and each kind of surface starts with a free one", () => {
  const ids = [...ROOM_ITEMS, ...SURFACES].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const kind of ["paper", "floor"]) assert.equal(SURFACES.find((s) => s.kind === kind).price, 0);
});

test("a new student has a desk and a rug, and can put them away", () => {
  assert.deepEqual(arrange([], {}).placed.map((p) => p.item.value), ["desk", "rug-round"]);
  const without = arrange(["mug"], { desk: "off" });
  assert.deepEqual(without.placed.map((p) => p.item.value), ["rug-round"]);
  assert.deepEqual(without.onDesk, [], "no desk, nothing on it");
});

test("a room is sound whatever the save says", () => {
  let seed = 5;
  const rnd = (n) => (seed = (seed * 16807) % 2147483647) % n;
  for (let i = 0; i < 300; i++) {
    const layout = Object.fromEntries(all.map((v) => [v, [`${rnd(20)},${rnd(20)},${rnd(4)}`, "junk", "off", "-1,2,9"][rnd(4) && rnd(4)]]));
    const { placed } = arrange([...all, "nope", "bed"], layout);
    assert.ok(sound(placed));
    assert.equal(new Set(placed.map((p) => p.item.value)).size, placed.length);
    const [x, z] = standAt(placed);
    assert.ok(Math.abs(x) < 3.5 && Math.abs(z) < 3);
  }
});

test("turning swaps the sides, and an occupied place gives the nearest free one", () => {
  const sofa = roomItem("sofa");
  assert.deepEqual(cellsOf(sofa, 1), [2, 4]);
  const table = { item: roomItem("table"), x: 5, z: 5, r: 0 };
  const spot = nearestFit(sofa, { x: 5, z: 5, r: 0 }, [table]);
  assert.ok(fits(sofa, spot, [table]));
  assert.ok(Math.hypot(spot.x - 5, spot.z - 5) <= 2);
  assert.ok(!fits(sofa, { x: COLS - 3, z: 0, r: 0 }, []));
  assert.ok(!fits(sofa, { x: 0, z: ROWS - 1, r: 0 }, []));
  assert.deepEqual(readSpot(writeSpot({ x: 3, z: 11, r: 2 })), { x: 3, z: 11, r: 2 });
});

test("links carry the room, and old or broken links still open", () => {
  const room = { n: "민지", c: "#fff", h: "none", l: {}, r: ["bed", "clock"], k: 1, s: 5, p: { bed: "2,2,1" }, w: "sky", f: "tile", t: "night" };
  assert.deepEqual(decodeRoomData(encodeRoomData(room)), room);
  const old = decodeRoomData(encodeRoomData({ n: "옛날", c: "#fff", h: "none", r: ["plant", "lamp"], k: 0 }));
  assert.deepEqual(arrange(old.r, old.p).placed.map((p) => p.item.value).sort(), ["desk", "plant", "rug-round"]);
  assert.deepEqual(decodeRoomData(encodeRoomData({ n: "x", r: [1, "nope", "bed"], p: { bed: 3 } })).r, ["bed"]);
  assert.equal(decodeRoomData("%%%"), null);
});

test("furniture moved on two devices ends up whole on one of the two places", () => {
  const save = (bed) => ({ main: { roomLayout: { bed } } });
  const merged = mergeSaves(save("0,0,0"), save("3,2,1"), save("8,4,2"));
  assert.equal(merged.main.roomLayout.bed, "3,2,1");
});
