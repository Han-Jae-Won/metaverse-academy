import test from "node:test";
import assert from "node:assert/strict";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const { ANIMALS, HABITATS, PEN_RADIUS, penViewPoint } = await import("../lib/animals.ts");
const K = await import("../lib/zooKeeper.ts");
const { HABITS, ROAM, frontZ, newMover, stepBaby, stepMover } = await import("../lib/zooMoves.ts");
const layout = await import("../components/scene/layout.ts");
const { ANIMAL_HOMES } = await import("../lib/animalNpcs.ts");
const { SOLIDS, STALLS } = await import("../components/scene/villagePlan.ts");
const { HALLS } = await import("../lib/halls.ts");
const { VILLAGERS } = await import("../lib/storyChapters.ts");
const { clearOfTransit, distToSegment, onLand, villageLanes } = await import("../lib/world/map.ts");

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const DAYS = Array.from({ length: 60 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));

test("every pen has room: off the lanes, buildings and other places, and you can stand in front of it", () => {
  layout.setHallLayout(HALLS.zoo);
  assert.equal(ANIMALS.length, 20);
  assert.equal(new Set(ANIMALS.map((a) => a.id)).size, 20);
  const lanes = villageLanes(false);
  for (const a of ANIMALS) {
    const view = penViewPoint(a);
    assert.ok(HABITATS.some((h) => h.id === a.habitat), a.id);
    for (let t = 0; t < 6.28; t += 0.3) assert.ok(onLand(a.pen[0] + Math.cos(t) * PEN_RADIUS, a.pen[1] + Math.sin(t) * PEN_RADIUS), `${a.id} on land`);
    assert.ok(clearOfTransit(...a.pen, PEN_RADIUS), `${a.id} transit`);
    for (const l of lanes) l.forEach((p, i) => i && assert.ok(distToSegment(...a.pen, l[i - 1], p) > PEN_RADIUS + 0.8, `${a.id} lane`));
    for (const [x, z, r] of SOLIDS) assert.ok(dist(a.pen, [x, z]) >= PEN_RADIUS + r - 0.01, `${a.id} solid ${x},${z}`);
    for (const n of ANIMAL_HOMES) if (n.zone === "village") assert.ok(dist(a.pen, n.home) > PEN_RADIUS + 1, `${a.id} ${n.id}`);
    for (const s of STALLS) assert.ok(dist(a.pen, s.pos) > PEN_RADIUS + 2 && dist(view, s.pos) > 3, `${a.id} market stall`);
    assert.ok(dist(a.pen, layout.FISHING_POS) > PEN_RADIUS + layout.FISHING_RADIUS + 1, `${a.id} fishing pond`);
    for (const v of VILLAGERS) if (v.zone === "village") assert.ok(dist(a.pen, v.at) > PEN_RADIUS + 1, `${a.id} ${v.id}`);
    for (const b of ANIMALS) if (a !== b) assert.ok(dist(a.pen, b.pen) > PEN_RADIUS * 2 + 1 && dist(view, penViewPoint(b)) > 4.4, `${a.id} ${b.id}`);
    const [x, z] = layout.resolveCollision(...view);
    assert.ok(dist([x, z], view) < 0.05, `${a.id}: something stands where you look from`);
  }
});

test("an animal never gets offered a second food it would also eat", () => {
  for (const { id } of ANIMALS)
    for (const day of DAYS) {
      const o = K.orderOf(id, day);
      assert.equal(new Set(o.choices).size, 3, id);
      assert.ok(o.choices.includes(K.DIETS[id].food));
      assert.ok(o.choices.every((f) => !K.DIETS[id].also.includes(f)), id);
      assert.ok(o.count >= 1 && o.count <= K.MOST_PIECES);
      assert.deepEqual(K.orderOf(id, day), o, "the same all day");
    }
  assert.ok(new Set(DAYS.map((d) => K.orderOf("lion", d).count)).size === 5, "every number comes up");
});

test("orders are said the way English says them", () => {
  const seen = new Set(ANIMALS.flatMap(({ id }) => DAYS.map((d) => K.orderOf(id, d).en)));
  for (const s of ["One carrot, please.", "Three bananas, please.", "Two fish, please.", "Five pieces of meat, please.", "One piece of meat, please.", "Four leafy branches, please."]) assert.ok(seen.has(s), s);
});

test("the bucket is right only with the right food and the right number", () => {
  const o = { food: "fish", count: 3 };
  const check = (food, count) => K.checkBucket(o, food && { food, count });
  assert.equal(check(null), "empty");
  assert.equal(check("hay", 3), "food");
  assert.equal(check("fish", 2), "more");
  assert.equal(check("fish", 4), "fewer");
  assert.equal(check("fish", 3), "right");
});

test("three hungry animals a day, and all of them get a turn", () => {
  const seen = new Set();
  for (const d of DAYS) {
    const h = K.hungryOn(d);
    assert.equal(new Set(h).size, K.HUNGRY_A_DAY);
    h.forEach((x) => seen.add(x));
  }
  assert.equal(seen.size, ANIMALS.length);
});

test("feeding pays once a day, and three days of it bring a baby", () => {
  const [day] = DAYS;
  const hungry = K.hungryOn(day);
  let s = { feeds: {}, fedOn: { date: "", got: [] } };
  const coins = hungry.map((id) => {
    const r = K.feedAnimal(s, id, day);
    s = r.next;
    assert.equal(K.feedAnimal(s, id, day), null);
    return r.result.coins;
  });
  assert.deepEqual(coins, [K.FEED_REWARD, K.FEED_REWARD, K.FEED_REWARD + K.HUNGRY_BONUS]);

  const id = ANIMALS.find((a) => DAYS.slice(0, 4).every((d) => !K.hungryOn(d).includes(a.id))).id;
  s = { feeds: {}, fedOn: { date: "", got: [] } };
  const babies = DAYS.slice(0, 4).map((d) => {
    const r = K.feedAnimal(s, id, d);
    s = r.next;
    return [r.result.coins, r.result.baby];
  });
  assert.deepEqual(babies, [[0, false], [0, false], [K.BABY_REWARD, true], [0, false]]);

  const almost = { feeds: Object.fromEntries(ANIMALS.map((a) => [a.id, a.id === id ? 2 : 3])), fedOn: { date: "", got: [] } };
  assert.equal(K.feedAnimal(almost, id, day).result.coins, K.BABY_REWARD + K.ALL_BABIES_BONUS);
});

test("animals stay inside the fence, greet you once, and come to the tray to eat", () => {
  let n = 1;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (const { id } of ANIMALS) {
    const k = { ...HABITS[id], nose: 1.2 };
    const s = newMover(rnd);
    const b = { x: 1, z: 0, h: 0, v: 0 };
    const go = (seconds, near, meal = false) => {
      const modes = [];
      for (let i = 0; i < seconds * 30; i++) {
        const before = s.mode;
        stepMover(s, k, 1 / 30, near, meal && i === 0, rnd);
        stepBaby(b, s, 0.9, k.walk, 1 / 30);
        if (s.mode !== before) modes.push(s.mode);
        assert.ok(Math.abs(s.x) <= ROAM.x + 0.01 && s.z >= ROAM.zMin - 0.01 && s.z <= PEN_RADIUS - 0.5, id);
        assert.ok(Math.hypot(b.x, b.z) < PEN_RADIUS - 0.2, `${id} baby`);
      }
      return modes;
    };
    assert.ok(!go(60, false).includes("greet"));
    assert.equal(go(40, true).filter((m) => m === "greet").length, 1, id);
    s.mode = "rest";
    go(5, true, true);
    assert.equal(s.mode, "eat", id);
    assert.ok(Math.abs(s.z - frontZ(k.nose)) < 0.1 && Math.abs(s.x) < 0.1, id);
    assert.ok(go(30, false).includes("rest"));
  }
});
