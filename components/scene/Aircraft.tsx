"use client";

import { useRef, type Ref } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  LatheGeometry,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
  type Group,
  type Mesh,
} from "three";
import type { HatId, Look } from "@/lib/shop";
import type { Vec2 } from "@/lib/world/map";
import { Avatar } from "./Avatar";
import { Kit } from "./kit";

/** The aircraft you can ride: airliner, helicopter and hot-air balloon. All face +z. Trip.tsx moves them. */

const skin = new MeshStandardMaterial({ vertexColors: true, metalness: 0.25, roughness: 0.4 });
const cloth = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: DoubleSide });
const lights = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const blur = new MeshBasicMaterial({ color: "#cbd5e1", transparent: true, opacity: 0.16, side: DoubleSide, depthWrite: false });
const flameMat = new MeshBasicMaterial({ color: "#ffb347", transparent: true, opacity: 0.85, toneMapped: false });

const WHITE = "#f5f7f9";
const GREY = "#c3cad1";
const DARK = "#27313a";
const GLASS = "#1c3140";

function Baked({ geo, mat = skin, shadow = true }: { geo: BufferGeometry; mat?: MeshStandardMaterial | MeshBasicMaterial; shadow?: boolean }) {
  return <mesh geometry={geo} material={mat} castShadow={shadow} raycast={() => null} dispose={null} />;
}
function Painted({ geo, color }: { geo: BufferGeometry; color: string }) {
  return (
    <mesh geometry={geo} castShadow raycast={() => null}>
      <meshStandardMaterial color={color} metalness={0.25} roughness={0.42} />
    </mesh>
  );
}

/** A thin plate from its outline. */
function plate(points: Vec2[], thick: number) {
  const s = new Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return new ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }).translate(0, 0, -thick / 2);
}
/** Lying flat, outline in [x, z]. */
const wing = (points: Vec2[], thick: number) => plate(points, thick).rotateX(Math.PI / 2);
/** Standing along the body, outline in [z, y]. */
const fin = (points: Vec2[], thick: number) => plate(points, thick).rotateY(-Math.PI / 2);
const along = (rFront: number, rBack: number, len: number, seg = 18) => new CylinderGeometry(rFront, rBack, len, seg).rotateX(Math.PI / 2);

// ── airliner ─────────────────────────────────────────────────────────────
const JET_Y = 1.1;
const jet = (() => {
  const body = new Kit();
  const paint = new Kit();
  const gear = new Kit();
  const lamp = new Kit();
  const profile: Vec2[] = [[0.02, -7], [0.22, -6.8], [0.55, -5.4], [0.9, -3.8], [1.05, -2.4], [1.05, 3.6], [1, 4.4], [0.84, 5.2], [0.55, 5.85], [0.25, 6.2], [0.01, 6.3]];
  const hull = new LatheGeometry(profile.map(([r, z]) => new Vector2(r, z)), 24).rotateX(Math.PI / 2);
  const p = hull.getAttribute("position");
  // the belly sweeps up toward the tail
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.max(0, -2.4 - p.getZ(i)) ** 2 * 0.035);
  hull.computeVertexNormals();
  body.add(hull, WHITE, 0, JET_Y);
  for (const e of [-1, 1]) {
    for (let z = -2.6; z <= 3.7; z += 0.52) body.box(0.06, 0.3, 0.24, GLASS, e * 1.02, JET_Y + 0.28, z);
    paint.box(0.05, 0.14, 6.6, "#fff", e * 1.035, JET_Y - 0.08, 0.5);
    body.add(wing([[e * 0.7, 2], [e * 6.2, -1.7], [e * 6.2, -2.5], [e * 0.7, -0.9]], 0.16).rotateZ(e * 0.07), GREY, 0, JET_Y - 0.45);
    body.add(wing([[e * 0.2, -5], [e * 2.6, -6.4], [e * 2.6, -7], [e * 0.2, -6.4]], 0.11).rotateZ(e * 0.06), GREY, 0, JET_Y + 0.55);
    paint.add(along(0.46, 0.34, 1.7), "#fff", e * 2.5, JET_Y - 0.85, 1.1);
    body.add(new TorusGeometry(0.44, 0.06, 8, 20), GREY, e * 2.5, JET_Y - 0.85, 1.95);
    body.add(along(0.38, 0.38, 0.05), DARK, e * 2.5, JET_Y - 0.85, 1.95);
    body.box(0.12, 0.4, 1, GREY, e * 2.5, JET_Y - 0.45, 0.8);
    lamp.add(new SphereGeometry(0.11, 8, 6), e < 0 ? "#4ade80" : "#ff5a4f", e * 6.2, JET_Y - 0.02, -1.8);
    gear.pole(0.07, 0.07, 1, DARK, e * 1.2, -0.65, -0.5);
    gear.add(new CylinderGeometry(0.3, 0.3, 0.34, 12).rotateZ(Math.PI / 2), "#15191d", e * 1.2, -0.6, -0.5);
  }
  gear.pole(0.06, 0.06, 1, DARK, 0, -0.65, 4.2);
  gear.add(new CylinderGeometry(0.25, 0.25, 0.3, 12).rotateZ(Math.PI / 2), "#15191d", 0, -0.65, 4.2);
  // windscreen
  body.box(1.1, 0.34, 0.5, GLASS, 0, JET_Y + 0.52, 5.02, 0.5);
  paint.add(fin([[-4.3, 0], [-6.2, 2.5], [-7.1, 2.5], [-6.7, 0]], 0.16), "#fff", 0, JET_Y + 0.85);
  return { body: body.bake(), paint: paint.bake(), gear: gear.bake(), lamp: lamp.bake() };
})();

export function Airliner({ ref, paint = "#2563eb" }: { ref: Ref<Group>; paint?: string }) {
  const wheels = useRef<Group>(null);
  useFrame(() => {
    // wheels up after take-off
    const w = wheels.current;
    if (w) w.visible = (w.parent?.position.y ?? 0) < 9;
  });
  return (
    <group ref={ref}>
      <Baked geo={jet.body} />
      <Painted geo={jet.paint} color={paint} />
      <Baked geo={jet.lamp} mat={lights} shadow={false} />
      <group ref={wheels}>
        <Baked geo={jet.gear} />
      </group>
    </group>
  );
}

// ── helicopter ───────────────────────────────────────────────────────────
const ROTOR = 4.2;
const heli = (() => {
  const body = new Kit();
  const paint = new Kit();
  paint.add(new SphereGeometry(1, 26, 18).scale(1.2, 1.1, 1.75), "#fff", 0, 1.75, 0);
  paint.add(along(0.42, 0.17, 4.6, 14), "#fff", 0, 2.15, -3.4);
  paint.add(fin([[-5, 0], [-5.9, 1.5], [-6.4, 1.5], [-6, 0]], 0.12), "#fff", 0, 2.15);
  paint.add(new SphereGeometry(1, 16, 10).scale(0.6, 0.42, 1), "#fff", 0, 2.75, -0.3);
  body.add(new SphereGeometry(1, 24, 16).scale(1.08, 0.92, 1.2), GLASS, 0, 1.85, 0.72);
  body.add(wing([[-1.1, -4.9], [1.1, -4.9], [1.1, -5.4], [-1.1, -5.4]], 0.09), GREY, 0, 2.2);
  body.pole(0.1, 0.13, 0.55, DARK, 0, 3, -0.1);
  for (const e of [-1, 1]) {
    body.add(along(0.08, 0.08, 4), DARK, e * 1.15, 0.08, 0.1);
    body.add(new CylinderGeometry(0.08, 0.08, 0.6, 8).rotateX(0.7), DARK, e * 1.15, 0.27, 2.24);
    for (const z of [-0.9, 1]) body.add(new CylinderGeometry(0.06, 0.06, 1, 8).rotateZ(e * 0.42), DARK, e * 0.95, 0.5, z);
    // seat beside each door
    body.box(0.75, 0.12, 0.9, "#8a5a3a", e * 1.35, 1.12, 0.1);
  }
  const rotor = new Kit();
  rotor.add(new CylinderGeometry(0.22, 0.22, 0.16, 12), DARK);
  rotor.box(ROTOR * 2, 0.05, 0.26, DARK).box(0.26, 0.05, ROTOR * 2, DARK);
  const tail = new Kit().add(new BoxGeometry(0.05, 1.7, 0.16), DARK).add(new BoxGeometry(0.05, 0.16, 1.7), DARK);
  const lamp = new Kit().add(new SphereGeometry(0.1, 8, 6), "#ff5a4f", 0, 3.72, -6.15);
  return { body: body.bake(), paint: paint.bake(), rotor: rotor.bake(), tail: tail.bake(), lamp: lamp.bake() };
})();

type RiderProps = { ref: Ref<Group>; color: string; hat: HatId; look: Look };

export function Helicopter({ ref, color, hat, look }: RiderProps) {
  const rotor = useRef<Group>(null);
  const tail = useRef<Group>(null);
  useFrame((_, dt) => {
    if (rotor.current) rotor.current.rotation.y += Math.min(dt, 0.1) * 27;
    if (tail.current) tail.current.rotation.x += Math.min(dt, 0.1) * 38;
  });
  return (
    <group ref={ref}>
      <Baked geo={heli.body} />
      <Painted geo={heli.paint} color={look.ride ?? "#e2574c"} />
      <Baked geo={heli.lamp} mat={lights} shadow={false} />
      <group ref={rotor} position={[0, 3.55, -0.1]}>
        <Baked geo={heli.rotor} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={blur} raycast={() => null}>
          <circleGeometry args={[ROTOR, 40]} />
        </mesh>
      </group>
      <group ref={tail} position={[0.2, 3, -5.9]}>
        <Baked geo={heli.tail} />
      </group>
      <group position={[-1.42, 1.18, 0.1]} scale={0.62}>
        <Avatar color={color} hat={hat} look={look} emote="sit" />
      </group>
    </group>
  );
}

// ── hot-air balloon ──────────────────────────────────────────────────────
const BAG_R = 3.7;
const BAG_Y = 8.6;
const bag = (() => {
  const base = new Kit();
  const paint = new Kit();
  const GORES = 16;
  for (let i = 0; i < GORES; i++) {
    const g = new SphereGeometry(BAG_R, 4, 22, (i * Math.PI * 2) / GORES, (Math.PI * 2) / GORES, 0, Math.PI * 0.86);
    const p = g.getAttribute("position");
    // the lower half narrows to the mouth
    for (let v = 0; v < p.count; v++) {
      const y = p.getY(v) / BAG_R;
      if (y < 0) p.setXYZ(v, p.getX(v) * (1 + y * 0.28), y * BAG_R * 1.35, p.getZ(v) * (1 + y * 0.28));
    }
    g.computeVertexNormals();
    if (i % 2) paint.add(g, "#fff", 0, BAG_Y);
    else base.add(g, i % 4 ? "#efb44a" : "#f8f1e2", 0, BAG_Y);
  }
  const basket = new Kit();
  basket.box(2.1, 0.14, 2.1, "#7a4f28", 0, 0.07);
  for (const e of [-1, 1]) {
    basket.box(2.1, 0.95, 0.12, "#b07f4a", 0, 0.55, e * 1);
    basket.box(0.12, 0.95, 2.1, "#b07f4a", e * 1, 0.55);
    for (const y of [0.35, 0.65]) {
      basket.box(2.16, 0.06, 0.16, "#8d6034", 0, y, e * 1);
      basket.box(0.16, 0.06, 2.16, "#8d6034", e * 1, y);
    }
    basket.box(2.3, 0.14, 0.22, "#6b4323", 0, 1.06, e * 1);
    basket.box(0.22, 0.14, 2.3, "#6b4323", e * 1, 1.06);
    for (const f of [-1, 1]) {
      basket.pole(0.035, 0.035, 3.3, "#5b4632", e * 0.96, 1, f * 0.96, 6);
      basket.add(new SphereGeometry(0.2, 10, 8).scale(1, 1.4, 1), "#d9c39a", e * 1.2, 0.5, f * 0.5);
    }
  }
  basket.box(2, 0.07, 0.07, DARK, 0, 3.2);
  basket.pole(0.24, 0.18, 0.3, "#94a3b8", 0, 3.1, 0, 12);
  return { base: base.bake(), paint: paint.bake(), basket: basket.bake() };
})();

export function Balloon({ ref, color, hat, look }: RiderProps) {
  const sway = useRef<Group>(null);
  const flame = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    sway.current?.rotation.set(Math.sin(t * 0.8) * 0.025, 0, Math.sin(t * 1.1) * 0.03);
    // the burner roars every few seconds
    const on = t % 3.2 < 1.5;
    flame.current?.scale.set(1, on ? 1 + Math.sin(t * 31) * 0.18 : 0.25, 1);
  });
  return (
    <group ref={ref}>
      <group ref={sway}>
        <Baked geo={bag.base} mat={cloth} />
        <mesh geometry={bag.paint} castShadow raycast={() => null}>
          <meshStandardMaterial color={look.ride ?? "#e2574c"} roughness={0.85} side={DoubleSide} />
        </mesh>
        <Baked geo={bag.basket} mat={cloth} />
        <group position={[0, 3.4, 0]}>
          <mesh ref={flame} material={flameMat} raycast={() => null}>
            <coneGeometry args={[0.2, 1.1, 10]} />
          </mesh>
        </group>
        <group position={[0, 0.14, 0]} scale={0.85}>
          <Avatar color={color} hat={hat} look={look} idle="player" />
        </group>
      </group>
    </group>
  );
}
