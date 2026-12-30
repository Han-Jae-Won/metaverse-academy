"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CircleGeometry, ConeGeometry, CylinderGeometry, MeshStandardMaterial, SphereGeometry, TorusGeometry, type Group, type InstancedMesh, type Mesh } from "three";
import { tracksToday, useDino } from "@/lib/dinoPlay";
import { BABIES, babyOf, eggOf, printOf, tracksOf, type Track } from "@/lib/dinoNest";
import { BONE_GATE, GEYSERS, NEST_ENTRY, NEST_POS, NEST_RADIUS, dinoOf, type DinoId, type Dinosaur } from "@/lib/dinosaurs";
import { useStore } from "@/lib/store";
import { today } from "@/lib/store-parts/days";
import { movingSolids } from "@/lib/traffic";
import { Dino } from "./Dino";
import { NearLabel } from "./Islands";
import { Kit } from "./kit";
import { seeded } from "./layout";
import { windTime } from "./materials";
import { boulder, natureMat } from "./nature";
import { SpotRing, furnitureMat } from "./Plaza";
import { puffGeo, puffMat, putPuff } from "./puffs";
import { water } from "./water";

const BONE = "#eae2cc";
const BONE_SHADE = "#cfc4a6";
const WOOD = "#8a5d36";
const none = () => null;

// ── the giant rib cage over the lane ─────────────────────────────────────
export function BoneGate() {
  const geo = useMemo(() => {
    const k = new Kit().frame(BONE_GATE.pos, 0.14);
    const half = BONE_GATE.length / 2;
    const top = 4.7;
    for (let i = 0; i <= 10; i++) {
      const z = -half + i;
      // backbone
      k.add(new SphereGeometry(0.34, 8, 6).scale(1, 0.8, 1.25), BONE, 0, top + Math.sin((i / 10) * Math.PI) * 0.5, z);
      k.box(0.12, 0.62, 0.3, BONE_SHADE, 0, top + 0.45 + Math.sin((i / 10) * Math.PI) * 0.5, z, -0.25);
      if (i % 2) continue;
      // a pair of ribs, widest in the middle
      const w = 2.7 + Math.sin(((i + 1) / 12) * Math.PI) * 0.9;
      const h = top + Math.sin((i / 10) * Math.PI) * 0.5;
      for (const e of [-1, 1]) {
        k.add(new TorusGeometry(1, 0.055, 6, 18, Math.PI * 0.62).rotateZ(-0.12 * Math.PI).scale(e * w, h, 2.4), i % 4 ? BONE : BONE_SHADE, 0, 0, z);
      }
    }
    // a hunter's skull resting beside the way in: deep jaws, holes for eyes and nose, a row of worn teeth
    k.frame([BONE_GATE.pos[0] + 4.4, BONE_GATE.pos[1] + half], 0.45);
    const lump = (r: number, seed: number, sx: number, sy: number, sz: number, tone: string, x: number, y: number, z: number, tip = 0) => k.add(boulder(r, seed, 3).scale(sx, sy, sz).rotateX(tip), tone, x, y, z, "stone");
    lump(0.8, 4, 0.82, 0.86, 1.0, BONE, 0, 1.05, -0.5);
    lump(0.62, 7, 0.78, 0.72, 2.0, BONE, 0, 0.98, 0.62, 0.12);
    lump(0.45, 2, 0.7, 0.62, 2.6, BONE_SHADE, 0, 0.26, 0.45, -0.05);
    for (const e of [-1, 1]) {
      lump(0.3, 9, 0.7, 1.7, 0.8, BONE_SHADE, e * 0.52, 0.62, -0.72, 0.25);
      lump(0.24, 5, 0.8, 0.5, 1.5, BONE, e * 0.46, 1.52, -0.3);
      k.add(new SphereGeometry(0.25, 12, 9).scale(0.45, 1, 0.9), "#2b2620", e * 0.58, 1.2, -0.3);
      k.add(new SphereGeometry(0.22, 12, 9).scale(0.4, 0.8, 1.3), "#2b2620", e * 0.46, 1.04, 0.42);
      k.add(new SphereGeometry(0.1, 9, 7).scale(0.5, 0.7, 1.2), "#2b2620", e * 0.24, 1.02, 1.58);
      for (let t = 0; t < 8; t++) {
        const [x, z] = [e * (0.41 - t * 0.024), 0.05 + t * 0.2];
        k.add(new ConeGeometry(0.055, 0.3 - (t % 3) * 0.05, 6).rotateX(Math.PI), "#e4d6b0", x, 0.62, z);
        k.add(new ConeGeometry(0.045, 0.18, 6), "#e4d6b0", x * 0.86, 0.5, z);
      }
    }
    return k.bake();
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={natureMat} castShadow receiveShadow raycast={none} />
      <NearLabel at={BONE_GATE.pos} y={6.7} within={34}>
        🦴 거인의 뼈 문
      </NearLabel>
    </group>
  );
}

// ── geysers ──────────────────────────────────────────────────────────────
const poolMats = GEYSERS.map(([x, z, r]) => water({ shallow: "#4fb0a4", deep: "#12616e", bed: "#cfa75c", shelf: [0.1, r * 0.8], chop: 0.35, size: 0.35, pool: [x, z, r] }));
const steamMat = puffMat("#eef3f4", { glow: 0.2 });
const PERIOD = 11;
const SPOUT = 3.4;
/** Balls of steam and spray for each spring: the jet, the drops falling back, the cloud that drifts off. */
const [JET, FALL, CLOUD] = [12, 12, 10];
const EACH = JET + FALL + CLOUD;

export function Geysers() {
  const ground = useMemo(() => {
    const k = new Kit();
    const rnd = seeded(77);
    for (const [x, z, r] of GEYSERS) {
      k.frame([x, z]);
      // rims in the colours of hot-spring minerals, uneven like spilled paint
      for (const [wide, tone, y] of [[1.7, "#a86a34", 0.012], [1.15, "#d39a45", 0.02], [0.6, "#e6d9b8", 0.028]] as const) {
        const disc = new CircleGeometry(r + wide, 40).rotateX(-Math.PI / 2);
        const p = disc.getAttribute("position");
        for (let i = 1; i < p.count; i++) {
          const a = Math.atan2(p.getZ(i), p.getX(i));
          const f = 1 + 0.07 * Math.sin(a * 5 + x) + 0.05 * Math.sin(a * 11 + z + wide);
          p.setXYZ(i, p.getX(i) * f, 0, p.getZ(i) * f);
        }
        k.add(disc, tone, 0, y, 0, "rock");
      }
      for (let i = 0; i < 17; i++) {
        const a = (i / 17) * Math.PI * 2 + rnd() * 0.3;
        k.add(boulder(0.12 + rnd() * 0.17, i, 1).scale(1.3, 0.6, 1), i % 3 ? "#d8c7a0" : "#b99a70", Math.cos(a) * (r + 0.12), 0.05, Math.sin(a) * (r + 0.12), "rock");
      }
    }
    return k.bake();
  }, []);
  const steam = useRef<InstancedMesh>(null);
  useFrame(() => {
    const m = steam.current;
    if (!m) return;
    const now = windTime.value;
    GEYSERS.forEach(([x, z, size], i) => {
      const t = (now + i * 3.9) % PERIOD;
      const on = t < SPOUT ? Math.sin((t / SPOUT) * Math.PI) ** 0.6 : 0;
      const high = on * size * 3.7;
      for (let n = 0; n < EACH; n++) {
        const id = i * EACH + n;
        const a = n * 2.4;
        if (n < JET) {
          const u = (now * 1.6 + n / JET) % 1;
          putPuff(m, id, x + Math.cos(a) * u * 0.18 * size, 0.1 + u * high, z + Math.sin(a) * u * 0.18 * size, (0.16 + u * 0.34) * size, on * 0.95);
        } else if (n < JET + FALL) {
          const u = (now * 0.9 + n / FALL) % 1;
          const out = u * (0.7 + (n % 3) * 0.25) * size;
          putPuff(m, id, x + Math.cos(a) * out, high * (1 - u * u) + 0.05, z + Math.sin(a) * out, (0.18 + u * 0.2) * size, on * 0.6 * (1 - u * 0.6));
        } else {
          const u = (now * (on ? 0.32 : 0.16) + n / CLOUD) % 1;
          putPuff(m, id, x + Math.sin(a + u) * 0.5 * size + u * u * 1.6, 0.25 + high * 0.75 + u * 3.2, z + Math.cos(a) * 0.45 * size, (0.45 + u * 1.1) * size, Math.min(1, u * 5) * (1 - u) * (0.28 + on * 0.45));
        }
      }
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <mesh geometry={ground} material={natureMat} receiveShadow raycast={none} />
      {GEYSERS.map(([x, z, r], i) => (
        <mesh key={x} position={[x, 0.05, z]} rotation={[-Math.PI / 2, 0, 0]} material={poolMats[i]} raycast={none}>
          <circleGeometry args={[r, 32]} />
        </mesh>
      ))}
      <instancedMesh ref={steam} args={[puffGeo, steamMat, EACH * GEYSERS.length]} frustumCulled={false} raycast={none} />
      <NearLabel at={[GEYSERS[0][0], GEYSERS[0][1]]} y={5.2} within={40}>
        ♨️ 솟는 온천
      </NearLabel>
    </group>
  );
}

// ── flowers where the crested dinosaurs graze ────────────────────────────
export function DinoFlowers({ at, r }: { at: [number, number]; r: number }) {
  const geo = useMemo(() => {
    const k = new Kit();
    const rnd = seeded(431);
    const colors = ["#f2b3c6", "#f7d154", "#fdf6e3", "#c79be0", "#ef8354"];
    for (let i = 0; i < 150; i++) {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd()) * r;
      k.frame([at[0] + Math.cos(a) * d, at[1] + Math.sin(a) * d], rnd() * 6);
      const h = 0.18 + rnd() * 0.24;
      k.pole(0.018, 0.022, h, "#5d8a3c", 0, 0, 0, 4);
      k.add(new SphereGeometry(0.1 + rnd() * 0.06, 6, 4).scale(1, 0.5, 1), colors[i % colors.length], 0, h + 0.02);
    }
    return k.bake();
  }, [at, r]);
  return <mesh geometry={geo} material={furnitureMat} receiveShadow raycast={none} />;
}

// ── two dome-heads sizing each other up ──────────────────────────────────
const DUEL = 10;
/** How far each stands from the middle, how fast it steps, and how low the head is, through one round. */
function duelAt(t: number): { gap: number; step: number; bow: number } {
  const NEAR = 1.95;
  const FAR = 4.6;
  if (t < 3.2) return { gap: NEAR + ((FAR - NEAR) * t) / 3.2, step: 0.55, bow: 0 }; // back off
  if (t < 5) return { gap: FAR, step: 0, bow: Math.min(1, (t - 3.2) / 0.8) }; // glare, head down
  if (t < 5.9) return { gap: FAR - (FAR - NEAR) * ((t - 5) / 0.9) ** 1.6, step: 1, bow: 1 }; // charge
  if (t < 6.5) return { gap: NEAR + Math.sin(((t - 5.9) / 0.6) * Math.PI) * 0.4, step: 0, bow: 1 - (t - 5.9) }; // bump
  return { gap: NEAR, step: 0, bow: Math.max(0, 0.4 - (t - 6.5)) };
}

export function PachyDuel({ d }: { d: Dinosaur }) {
  const a = useRef<Group>(null);
  const b = useRef<Group>(null);
  const moving = useRef(0);
  const yaw = 0.35;
  useEffect(() => () => void movingSolids.delete("dino-pachy"), []);
  useFrame(({ clock }) => {
    const { gap, step, bow } = duelAt(clock.elapsedTime % DUEL);
    moving.current += (step - moving.current) * 0.2;
    const solids: [number, number, number][] = [];
    for (const [g, e] of [[a.current, -1], [b.current, 1]] as const) {
      if (!g) continue;
      const x = d.home[0] + Math.cos(yaw) * gap * e;
      const z = d.home[1] - Math.sin(yaw) * gap * e;
      g.position.set(x, 0, z);
      g.rotation.set(bow * 0.3, yaw - (e * Math.PI) / 2, 0, "YXZ");
      solids.push([x, z, 1.2]);
    }
    movingSolids.set("dino-pachy", solids);
  });
  return (
    <>
      <group ref={a}>
        <Dino kind="pachy" movingRef={moving} seed={3} />
      </group>
      <group ref={b} scale={0.94}>
        <Dino kind="pachy" movingRef={moving} seed={6} />
      </group>
    </>
  );
}

// ── hatchery ─────────────────────────────────────────────────────────────
const eggGeo = new SphereGeometry(0.34, 16, 12).scale(1, 1.3, 1);
/** The egg waits in front, where the student stands. */
const EGG_Z = 2.6;

export function Hatchery() {
  const near = useStore((s) => s.nearby === "eggs");
  const babies = useDino((s) => s.babies);
  const hatchedToday = useDino((s) => s.hatchDay === today());
  const egg = useRef<Mesh>(null);
  const baby = eggOf(today(), babies);
  const shell = useMemo(() => new MeshStandardMaterial({ color: baby.shell, roughness: 0.6 }), [baby.shell]);
  useEffect(() => () => shell.dispose(), [shell]);

  const geo = useMemo(() => {
    const k = new Kit().frame(NEST_POS);
    const rnd = seeded(58);
    k.add(new CircleGeometry(NEST_RADIUS, 32).rotateX(-Math.PI / 2), "#a78a5c", 0, 0.018);
    // low log fence, open to the south
    for (let i = 0; i < 22; i++) {
      const a = Math.PI * 0.68 + (i / 21) * Math.PI * 1.64;
      const [x, z] = [Math.cos(a) * (NEST_RADIUS - 0.15), Math.sin(a) * (NEST_RADIUS - 0.15)];
      k.pole(0.09, 0.11, 0.62, WOOD, x, 0, z, 6);
      if (i < 21) {
        const n = a + (Math.PI * 1.64) / 42;
        const r = NEST_RADIUS - 0.15;
        k.add(new CylinderGeometry(0.05, 0.05, 1.2, 5).rotateZ(Math.PI / 2).rotateY(Math.PI / 2 - n), "#a06f43", Math.cos(n) * r, 0.46, Math.sin(n) * r);
      }
    }
    // a big nest in front and three small ones behind, woven from twigs and leaves
    for (const [nx, nz, r] of [[0, EGG_Z, 0.85], [-2.9, -1.9, 0.6], [0, -3.2, 0.6], [2.9, -1.9, 0.6]]) {
      k.add(new SphereGeometry(r * 0.95, 14, 6).scale(1, 0.24, 1), "#6d8a42", nx, 0.05, nz);
      k.add(new TorusGeometry(r, r * 0.27, 7, 18).rotateX(Math.PI / 2), "#7a5a34", nx, r * 0.2, nz);
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        k.add(
          new CylinderGeometry(0.025, 0.03, r * 0.9, 4).rotateZ(Math.PI / 2 - 0.25 + rnd() * 0.5).rotateY(-a + 1.2 + rnd() * 0.5),
          i % 3 ? "#9b7743" : "#5f8a3f",
          nx + Math.cos(a) * r,
          r * 0.32 + rnd() * 0.08,
          nz + Math.sin(a) * r,
        );
      }
      if (nz !== EGG_Z) {
        // left-over shells
        for (const e of [-1, 1]) k.add(new SphereGeometry(0.2, 9, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), "#efe5cf", nx + e * 0.2, r * 0.42, nz + e * 0.08);
      }
    }
    return k.bake();
  }, []);

  useFrame(({ clock }) => {
    // the egg rocks now and then
    const t = clock.elapsedTime % 4;
    if (egg.current) egg.current.rotation.z = t < 1 ? Math.sin(t * 26) * 0.1 * (1 - t) : 0;
  });

  return (
    <group>
      <mesh geometry={geo} material={furnitureMat} castShadow receiveShadow raycast={none} />
      {!hatchedToday && <mesh ref={egg} geometry={eggGeo} material={shell} position={[NEST_POS[0], 0.55, NEST_POS[1] + EGG_Z]} castShadow raycast={none} />}
      {BABIES.filter((b) => babies.includes(b.id)).map((b, i) => (
        <BabyDino key={b.id} id={b.id} index={i} />
      ))}
      <SpotRing at={NEST_ENTRY} near={near} />
      <NearLabel at={NEST_POS} y={3} within={40}>
        🥚 공룡 알 부화장
      </NearLabel>
    </group>
  );
}

/** Scale that makes every baby about knee-high. */
const BABY_SIZE: Partial<Record<DinoId, number>> = { trex: 0.25, brachio: 0.17, triceratops: 0.3, parasauro: 0.26, stego: 0.27, ankylo: 0.36 };

function BabyDino({ id, index }: { id: DinoId; index: number }) {
  const g = useRef<Group>(null);
  const moving = useRef(0);
  const st = useRef({ x: Math.cos(index * 1.05 + 0.4) * 1.6, z: Math.sin(index * 1.05 + 0.4) * 1.6 - 0.6, tx: Math.cos(index * 1.05 + 0.4) * 1.6, tz: Math.sin(index * 1.05 + 0.4) * 1.6 - 0.6, yaw: index, wait: index * 0.7, rnd: seeded(300 + index * 71) });
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    const s = st.current;
    let step = 0;
    if (s.wait > 0) s.wait -= dt;
    else {
      const [dx, dz] = [s.tx - s.x, s.tz - s.z];
      if (Math.hypot(dx, dz) < 0.12) {
        // each keeps to its own side, so they do not walk through one another
        const a = ((index + s.rnd() * 0.8) / BABIES.length) * Math.PI * 2;
        const r = 0.7 + s.rnd() * 1.2;
        s.tx = Math.cos(a) * r;
        s.tz = Math.sin(a) * r - 0.6;
        s.wait = 0.6 + s.rnd() * 2.6;
      } else {
        const turn = Math.atan2(dx, dz) - s.yaw;
        s.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 6);
        s.x += (dx / Math.hypot(dx, dz)) * 0.7 * dt;
        s.z += (dz / Math.hypot(dx, dz)) * 0.7 * dt;
        step = 1;
      }
    }
    moving.current += (step - moving.current) * Math.min(1, dt * 8);
    g.current?.position.set(NEST_POS[0] + s.x, 0.02, NEST_POS[1] + s.z);
    if (g.current) g.current.rotation.y = s.yaw;
  });
  return (
    <group ref={g} scale={BABY_SIZE[id] ?? 0.25}>
      <Dino kind={id} movingRef={moving} seed={index + 20} young />
    </group>
  );
}

// ── today's footprints ───────────────────────────────────────────────────
const STEPS = 6;
const mudMat = new MeshStandardMaterial({ vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 });

function trackGeometry(t: Track) {
  const p = printOf(t.maker);
  const k = new Kit().frame(t.at, t.yaw);
  // a strip of soft mud with the prints pressed into it
  k.add(new CircleGeometry(1, 30).scale(p.size * 1.9 + 0.5, p.stride * STEPS * 0.27 + 0.9, 1).rotateX(-Math.PI / 2), "#8f7350", 0, 0.02);
  for (let i = 0; i < STEPS; i++) {
    const side = i % 2 ? 1 : -1;
    const z = (i - (STEPS - 1) / 2) * p.stride * 0.5;
    for (const d of p.dents) {
      const g = new CircleGeometry(1, 14).scale(d.rx * p.size, d.ry * p.size, 1);
      if (d.turn) g.rotateZ(side * d.turn); // left and right feet mirror each other
      // laid flat with the toes toward +z
      g.rotateX(-Math.PI / 2).rotateY(Math.PI);
      k.add(g, "#46341f", -side * d.x * p.size + side * p.size * 0.85, 0.034, z + d.y * p.size);
    }
  }
  return k.bake();
}

export function Footprints() {
  const [day, setDay] = useState(() => today());
  useFrame(() => {
    const now = today();
    if (now !== day) setDay(now);
  });
  return tracksOf(day).map((t, i) => <TrackSpot key={`${day}-${i}`} t={t} i={i} day={day} />);
}

function TrackSpot({ t, i, day }: { t: Track; i: number; day: string }) {
  const near = useStore((s) => s.nearby === `track:${i}`);
  const got = useDino((s) => tracksToday(s, day).includes(i));
  const geo = useMemo(() => trackGeometry(t), [t]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <group>
      <mesh geometry={geo} material={mudMat} receiveShadow raycast={none} />
      {!got && <SpotRing at={t.at} near={near} color="#ffd9a0" />}
      <NearLabel at={t.at} y={1.9} within={26}>
        {got ? `✅ ${babyOf(t.maker)?.emoji ?? dinoOf(t.maker)?.emoji ?? "🐾"} ${dinoOf(t.maker)?.name} 발자국` : "🐾 누구 발자국일까?"}
      </NearLabel>
    </group>
  );
}
