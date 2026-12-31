"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PointsMaterial,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type InstancedMesh,
} from "three";
import type { Hall } from "@/lib/halls";
import { useGraphics } from "@/lib/graphics";
import type { ZoneId } from "@/lib/world/map";
import { useZone } from "@/lib/zone";
import { Kit } from "./kit";
import { lampsOf, type Lamp, type LampKind } from "./lampPlan";
import { LightPool, type Lit } from "./lights";
import { seeThrough } from "./materials";

const IRON = "#2f3c46";
const BRASS = "#c8973f";
const GLASS = "#fff0cc";
const noHit = () => null;

type Point = [number, number, number];

/** Set while the simple shapes for lamps further away are made. */
let far = false;

/** Six-sided lantern: brass base, tapered glass between iron ribs, a flared roof and a finial. `y` is the bottom of the glass. */
function lantern(k: Kit, g: Kit, x: number, y: number, s = 1) {
  k.pole(0.15 * s, 0.09 * s, 0.09 * s, BRASS, x, y - 0.09 * s, 0, 6);
  g.pole(0.21 * s, 0.13 * s, 0.44 * s, GLASS, x, y, 0, 6);
  for (let i = 0; i < 6 && !far; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new CylinderGeometry(0.012 * s, 0.012 * s, 0.45 * s, 4, 1, true).rotateX(0.18).translate(0, 0.22 * s, 0.175 * s).rotateY(a);
    k.add(rib, IRON, x, y, 0);
  }
  k.pole(0.25 * s, 0.25 * s, 0.035 * s, BRASS, x, y + 0.44 * s, 0, 6);
  k.pole(0.09 * s, 0.27 * s, 0.17 * s, IRON, x, y + 0.475 * s, 0, 6);
  k.pole(0.03 * s, 0.09 * s, 0.1 * s, IRON, x, y + 0.645 * s, 0, 6);
  if (!far) k.add(new SphereGeometry(0.045 * s, 8, 6), BRASS, x, y + 0.78 * s, 0);
}

const tube = (k: Kit, pts: Point[], r: number, color: string, n = 14) => k.add(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), far ? 5 : n, r, far ? 3 : 6), color);

/** Stepped iron foot and a slim tapered column with brass rings. */
function column(k: Kit, h: number, s = 1) {
  if (far) return void k.pole(0.05 * s, 0.13 * s, h, IRON, 0, 0, 0, 5);
  k.pole(0.24 * s, 0.28 * s, 0.12, IRON, 0, 0, 0, 8);
  k.pole(0.15 * s, 0.21 * s, 0.4, IRON, 0, 0.12, 0, 8);
  k.pole(0.165 * s, 0.165 * s, 0.05, BRASS, 0, 0.52, 0, 12);
  k.pole(0.05 * s, 0.09 * s, h - 0.57, IRON, 0, 0.57, 0, 8);
  k.pole(0.095 * s, 0.095 * s, 0.06, BRASS, 0, 1.25, 0, 10);
  k.pole(0.085 * s, 0.085 * s, 0.06, BRASS, 0, h - 0.75, 0, 10);
}

type Model = { iron: BufferGeometry; glass: BufferGeometry; bulbs: Point[] };


const MODELS: Record<LampKind, () => Model> = {
  // a crowned lantern with two more on scrolled arms
  grand: () => {
    const [k, g] = [new Kit(), new Kit()];
    column(k, 3.75, 1.2);
    lantern(k, g, 0, 3.86, 1.25);
    for (const e of [-1, 1]) {
      tube(k, [[0, 2.75, 0], [e * 0.4, 2.62, 0], [e * 0.78, 2.8, 0], [e * 0.82, 3.08, 0]], 0.035, IRON);
      k.add(new TorusGeometry(0.14, 0.022, far ? 3 : 5, far ? 6 : 14), BRASS, e * 0.3, 2.84, 0);
      lantern(k, g, e * 0.82, 3.16);
    }
    return { iron: k.bake(), glass: g.bake(), bulbs: [[0, 4.14, 0], [-0.82, 3.38, 0], [0.82, 3.38, 0]] };
  },
  // two arms arching out like a fountain, lanterns hanging from their tips
  twin: () => {
    const [k, g] = [new Kit(), new Kit()];
    column(k, 3.6);
    k.pole(0.02, 0.05, 0.42, BRASS, 0, 3.6, 0, 8);
    k.add(new SphereGeometry(0.07, 10, 8), BRASS, 0, 4.04, 0);
    for (const e of [-1, 1]) {
      tube(k, [[0, 3.0, 0], [e * 0.22, 3.6, 0], [e * 0.62, 3.86, 0], [e * 0.95, 3.68, 0], [e * 0.98, 3.52, 0]], 0.03, IRON, 16);
      k.add(new TorusGeometry(0.13, 0.02, far ? 3 : 5, far ? 6 : 14), BRASS, e * 0.26, 3.32, 0);
      lantern(k, g, e * 0.98, 2.72);
    }
    return { iron: k.bake(), glass: g.bake(), bulbs: [[-0.98, 2.94, 0], [0.98, 2.94, 0]] };
  },
  // a shepherd's crook with one lantern leaning over the lane
  crook: () => {
    const [k, g] = [new Kit(), new Kit()];
    column(k, 3.1, 0.9);
    tube(k, [[0, 3.05, 0], [0.04, 3.5, 0], [0.32, 3.84, 0], [0.66, 3.76, 0], [0.78, 3.46, 0]], 0.034, IRON, 18);
    k.add(new TorusGeometry(0.15, 0.022, far ? 3 : 5, far ? 6 : 16), BRASS, 0.2, 3.3, 0);
    lantern(k, g, 0.78, 2.62, 1.05);
    return { iron: k.bake(), glass: g.bake(), bulbs: [[0.78, 2.86, 0]] };
  },
};
const built = new Map<LampKind, Model & { lite: BufferGeometry }>();
function model(kind: LampKind) {
  let m = built.get(kind);
  if (!m) {
    const full = MODELS[kind]();
    far = true;
    const lite = MODELS[kind]();
    far = false;
    lite.glass.dispose();
    built.set(kind, (m = { ...full, lite: lite.iron }));
  }
  return m;
}

/** Soft round glow that fades to nothing at its rim. */
function glowTexture(power: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(255,255,255,${Math.pow(1 - i / 10, power)})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

const ironMat = seeThrough(new MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.35 }));
const POOL_R = 6.4;
const poolGeo = new CircleGeometry(POOL_R, 28).rotateX(-Math.PI / 2);

/** World position of a point given in a lamp's own frame. */
const place = (l: Lamp, [x, y, z]: Point): Point => [l.x + Math.cos(l.yaw) * x + Math.sin(l.yaw) * z, y, l.z - Math.sin(l.yaw) * x + Math.cos(l.yaw) * z];

type Mats = { glass: MeshStandardMaterial; pool: MeshBasicMaterial; halo: PointsMaterial };

/** Light pool on the ground under each lamp and a halo round each lantern: cheap, so every lamp can have them. */
function Glow({ lamps, mats }: { lamps: Lamp[]; mats: Mats }) {
  const pools = useRef<InstancedMesh>(null);
  const halos = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(lamps.flatMap((l) => model(l.kind).bulbs.flatMap((b) => place(l, b))), 3));
    return g;
  }, [lamps]);
  useLayoutEffect(() => () => halos.dispose(), [halos]);
  useLayoutEffect(() => {
    const m = pools.current;
    if (!m) return;
    const o = new Object3D();
    lamps.forEach((l, i) => {
      const [x, , z] = place(l, l.kind === "crook" ? [0.78, 0, 0] : [0, 0, 0]);
      o.position.set(x, 0.045, z);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [lamps]);
  return (
    <>
      <instancedMesh ref={pools} args={[poolGeo, mats.pool, lamps.length]} raycast={noHit} />
      <points geometry={halos} material={mats.halo} raycast={noHit} />
    </>
  );
}

/** Lamps closer than this show their scrolls and rings. */
const FINE = 26;
/** Beyond this a lamp is thinner than a pixel. */
const SEEN = 130;

function Posts({ kind, lamps, mats }: { kind: LampKind; lamps: Lamp[]; mats: Mats }) {
  const fine = useRef<InstancedMesh>(null);
  const lite = useRef<InstancedMesh>(null);
  const glass = useRef<InstancedMesh>(null);
  const shadows = useGraphics((s) => s.quality) === "high";
  const m = model(kind);
  const places = useMemo(() => {
    const o = new Object3D();
    return lamps.map((l) => {
      o.position.set(l.x, 0, l.z);
      o.rotation.set(0, l.yaw, 0);
      o.updateMatrix();
      return o.matrix.clone();
    });
  }, [lamps]);
  const sorted = useRef<[number, number] | null>(null);
  useLayoutEffect(() => void (sorted.current = null), [lamps, shadows]);
  useFrame(({ camera }) => {
    const [a, b, g] = [fine.current, lite.current, glass.current];
    const { x, z } = camera.position;
    // sort again only after a few steps
    if (!a || !b || !g || (sorted.current && Math.hypot(sorted.current[0] - x, sorted.current[1] - z) < 3)) return;
    sorted.current = [x, z];
    let [na, nb, ng] = [0, 0, 0];
    lamps.forEach((l, i) => {
      const d = Math.hypot(l.x - x, l.z - z);
      if (d > SEEN) return;
      if (d < FINE) a.setMatrixAt(na++, places[i]);
      else b.setMatrixAt(nb++, places[i]);
      g.setMatrixAt(ng++, places[i]);
    });
    for (const [mesh, n] of [[a, na], [b, nb], [g, ng]] as const) {
      mesh.count = n;
      mesh.visible = n > 0;
      mesh.instanceMatrix.needsUpdate = true;
      if (n) mesh.computeBoundingSphere();
    }
  });
  return (
    <>
      <instancedMesh ref={fine} args={[m.iron, ironMat, lamps.length]} castShadow={shadows} raycast={noHit} />
      <instancedMesh ref={lite} args={[m.lite, ironMat, lamps.length]} castShadow={shadows} raycast={noHit} />
      <instancedMesh ref={glass} args={[m.glass, mats.glass, lamps.length]} raycast={noHit} />
    </>
  );
}

const KINDS: LampKind[] = ["grand", "twin", "crook"];

function Island({ lamps, lampsOn, mats }: { lamps: Lamp[]; lampsOn: boolean; mats: Mats }) {
  const groups = useMemo(() => KINDS.map((kind) => ({ kind, list: lamps.filter((l) => l.kind === kind) })).filter((g) => g.list.length), [lamps]);
  return (
    <>
      {groups.map(({ kind, list }) => (
        <Posts key={`${kind}${list.length}`} kind={kind} lamps={list} mats={mats} />
      ))}
      {lampsOn && lamps.length > 0 && <Glow key={lamps.length} lamps={lamps} mats={mats} />}
    </>
  );
}

/** Street lamps of every island close enough to be drawn. */
export function StreetLamps({ hall, lampsOn }: { hall: Hall; lampsOn: boolean }) {
  const near = useZone((s) => s.near);
  const high = useGraphics((s) => s.quality) === "high";
  const islands = useMemo(() => near.map((zone): [ZoneId, Lamp[]] => [zone, lampsOf(zone, hall)]), [near, hall]);
  const lit = useMemo(
    () =>
      islands.flatMap(([, list]) =>
        list.map((l): Lit => {
          const [x, y, z] = place(l, l.kind === "crook" ? [0.78, 2.5, 0] : [0, 3.3, 0]);
          return { x, y, z, color: "#ffcf8a", power: 30, reach: 17 };
        }),
      ),
    [islands],
  );
  const mats = useMemo<Mats>(() => {
    const add = { transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false } as const;
    return {
      glass: seeThrough(new MeshStandardMaterial({ vertexColors: true, emissive: "#ffc56e", roughness: 0.3 })),
      pool: new MeshBasicMaterial({ ...add, map: glowTexture(1.7), color: "#ffad63", opacity: 0.3 }),
      halo: new PointsMaterial({ ...add, map: glowTexture(2.6), color: "#ffc37a", size: 3.2, opacity: 0.85 }),
    };
  }, []);
  mats.glass.emissiveIntensity = lampsOn ? 2.4 : 0.12;
  return (
    <>
      {islands.map(([zone, lamps]) => (
        <Island key={zone} lamps={lamps} lampsOn={lampsOn} mats={mats} />
      ))}
      <LightPool lamps={lit} count={lampsOn ? (high ? 5 : 3) : 0} />
    </>
  );
}
