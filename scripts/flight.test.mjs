import test from "node:test";
import assert from "node:assert/strict";
import { hoverPath, hoverPoint, HOVER_HEIGHT } from "../lib/world/hover.ts";
import { hubOf, modeBetween, modeWith, ZONES } from "../lib/world/map.ts";

test("the aircraft you pick is used wherever it can go", () => {
  for (const a of ZONES) {
    for (const b of ZONES) {
      assert.equal(modeWith(null, a.id, b.id), modeBetween(a.id, b.id));
      assert.equal(modeWith("heli", a.id, b.id), "heli");
      assert.equal(modeWith("balloon", a.id, b.id), "balloon");
      const m = modeWith("plane", a.id, b.id);
      if (m === "plane") for (const z of [a, b]) assert.ok(hubOf(z.id === "park" ? "village" : z.id, "airport"));
      else assert.equal(m, "car");
    }
  }
});

test("helicopter and balloon go straight up, over everything, and land facing the landmark", () => {
  for (const mode of ["heli", "balloon"]) {
    for (const to of [[700, -300], [30, 40], [0, 0]]) {
      const from = [0, 0];
      const face = [0, 1];
      const path = hoverPath(from, to, face);
      const at = (u) => hoverPoint(mode, path.from, path.bend, path.to, u);
      assert.deepEqual([at(0).x, at(0).y, at(0).z], [0, 0, 0]);
      assert.ok(Math.hypot(at(1).x - to[0], at(1).z - to[1]) < 1e-9 && at(1).y === 0);
      assert.ok(Math.abs(at(1).yaw - Math.atan2(face[0], face[1])) < 1e-6);
      for (let u = 0; u <= 1; u += 0.005) {
        const p = at(u);
        assert.ok([p.x, p.y, p.z, p.yaw, p.pitch].every(Number.isFinite));
        const away = Math.min(Math.hypot(p.x, p.z), Math.hypot(p.x - to[0], p.z - to[1]));
        if (away > 8) assert.ok(p.y > HOVER_HEIGHT[mode] * 0.75, `${mode} ${u} ${p.y}`);
      }
    }
  }
});
