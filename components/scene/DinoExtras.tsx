"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CircleGeometry, CylinderGeometry, MeshStandardMaterial, SphereGeometry, TorusGeometry, type Group, type Mesh } from "three";
import { tracksToday, useDino } from "@/lib/dinoPlay";
import { BABIES, babyOf, eggOf, printOf, tracksOf, type Track } from "@/lib/dinoNest";
import { BONE_GATE, GEYSERS, NEST_ENTRY, NEST_POS, NEST_RADIUS, dinoOf, type DinoId, type Dinosaur } from "@/lib/dinosaurs";
import { useStore } from "@/lib/store";
import { today } from "@/lib/store-parts/days";
import { movingSolids } from "@/lib/traffic";
import { RealisticDino } from "./DinoModels";
import { NearLabel } from "./Islands";
import { Kit } from "./kit";
import { seeded } from "./layout";
import { SpotRing, furnitureMat } from "./Plaza";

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
    // skull resting beside the way in
    k.add(new SphereGeometry(0.95, 12, 9).scale(0.85, 0.75, 1.1), BONE, 4.4, 0.65, half - 0.6);
    k.box(0.95, 0.5, 1.7, BONE, 4.4, 0.45, half + 0.9);
    k.box(0.85, 0.2, 1.8, BONE_SHADE, 4.4, 0.1, half + 0.8);
    for (const e of [-1, 1]) {
      k.add(new SphereGeometry(0.24, 8, 6), "#3b342c", 4.4 + e * 0.68, 0.95, half - 0.1);
      for (let t = 0; t < 5; t++) k.cone(0.07, 0.24, "#fbf6e6", 4.4 + e * 0.42, 0.16, half + 0.35 + t * 0.3, 5);
    }
    return k.bake();
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={furnitureMat} castShadow receiveShadow raycast={none} />
      <NearLabel at={BONE_GATE.pos} y={6.7} within={34}>
        🦴 거인의 뼈 문
      </NearLabel>
    </group>
  );
}

// ── geysers ──────────────────────────────────────────────────────────────
const poolMat = new MeshStandardMaterial({ color: "#3fb6b2", roughness: 0.12, metalness: 0.1, emissive: "#0e5d62", emissiveIntensity: 0.35 });
const jetMat = new MeshStandardMaterial({ color: "#eefcff", roughness: 0.6, transparent: true, opacity: 0.6, depthWrite: false });
const jetGeo = new CylinderGeometry(0.42, 0.16, 1, 9, 1, true).translate(0, 0.5, 0);
const puffGeo = new SphereGeometry(1, 9, 7);
const PERIOD = 11;
const SPOUT = 3.4;

export function Geysers() {
  const ground = useMemo(() => {
    const k = new Kit();
    const rnd = seeded(77);
    for (const [x, z, r] of GEYSERS) {
      k.frame([x, z]);
      // rims in the colours of hot-spring minerals
      k.add(new CircleGeometry(r + 1.5, 28).rotateX(-Math.PI / 2), "#d9a14a", 0, 0.012);
      k.add(new CircleGeometry(r + 0.9, 28).rotateX(-Math.PI / 2), "#e8c66a", 0, 0.022);
      k.add(new CircleGeometry(r + 0.4, 28).rotateX(-Math.PI / 2), "#efe9d6", 0, 0.032);
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2 + rnd() * 0.3;
        k.add(new SphereGeometry(0.2 + rnd() * 0.18, 6, 5).scale(1.2, 0.6, 1), i % 2 ? "#cfc3a8" : "#b9a98a", Math.cos(a) * (r + 0.25), 0.08, Math.sin(a) * (r + 0.25));
      }
    }
    return k.bake();
  }, []);
  const spouts = useRef<Group>(null);
  useFrame(({ clock }) => {
    spouts.current?.children.forEach((g, i) => {
      const t = (clock.elapsedTime + i * 3.9) % PERIOD;
      const on = t < SPOUT ? Math.sin((t / SPOUT) * Math.PI) ** 0.6 : 0;
      const size = GEYSERS[i][2];
      const [jet, ...puffs] = g.children;
      jet.visible = on > 0.02;
      jet.scale.set(size * (0.9 + 0.1 * Math.sin(t * 31)), Math.max(0.01, on * size * (3.6 + 0.25 * Math.sin(t * 23))), size);
      puffs.forEach((p, n) => {
        const u = (clock.elapsedTime * (on ? 0.6 : 0.22) + n / puffs.length) % 1;
        const from = on * size * 3.3;
        p.position.set(Math.sin(n * 2.4 + u * 2) * 0.5 * size, 0.2 + from + u * 2.6, Math.cos(n * 1.7) * 0.4 * size);
        p.scale.setScalar((0.25 + Math.sin(u * Math.PI) * (0.35 + on * 0.5)) * size * (u > 0.9 ? (1 - u) * 10 : 1));
      });
    });
  });
  return (
    <group>
      <mesh geometry={ground} material={furnitureMat} receiveShadow raycast={none} />
      {GEYSERS.map(([x, z, r]) => (
        <mesh key={x} position={[x, 0.05, z]} rotation={[-Math.PI / 2, 0, 0]} material={poolMat} raycast={none}>
          <circleGeometry args={[r, 26]} />
        </mesh>
      ))}
      <group ref={spouts}>
        {GEYSERS.map(([x, z]) => (
          <group key={x} position={[x, 0.05, z]}>
            <mesh geometry={jetGeo} material={jetMat} raycast={none} />
            {[0, 1, 2, 3].map((n) => (
              <mesh key={n} geometry={puffGeo} material={jetMat} raycast={none} />
            ))}
          </group>
        ))}
      </group>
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
        <RealisticDino kind="pachy" movingRef={moving} seed={3} />
      </group>
      <group ref={b} scale={0.94}>
        <RealisticDino kind="pachy" movingRef={moving} seed={6} />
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
      <RealisticDino kind={id} movingRef={moving} seed={index + 20} />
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
