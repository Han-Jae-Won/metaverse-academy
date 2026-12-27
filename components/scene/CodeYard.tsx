"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, CapsuleGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry, MeshStandardMaterial, Object3D, SRGBColorSpace, SphereGeometry, TorusGeometry, type Group, type InstancedMesh, BoxGeometry } from "three";
import { SORTS, sortMoments, startOrder, type Moment } from "@/lib/algoShow";
import { usePlazaDrawing } from "@/lib/codeNotes";
import { POND, POND_ENTRY } from "@/lib/mindGarden";
import { reducedMotion } from "@/lib/motion";
import { myPos } from "@/lib/multiplayer";
import { MODULE_KINDS, PY_MODULES } from "@/lib/pyModules";
import { useStore } from "@/lib/store";
import { SAMPLES, type Op } from "@/lib/turtle";
import { PAPER_SIDE, TurtlePainter } from "@/lib/turtlePaint";
import { NEWS_ENTRY, NEWS_POS, ROBOT_ENTRY, ROBOT_POS, seeded } from "./layout";
import { Kit } from "./kit";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";

const none = () => null;
const METAL = "#46545c";
const STONE = "#c9cfd0";
const AMBER = "#b8620e";
const far = ([x, z]: [number, number]) => Math.hypot(myPos.x - x, myPos.z - z) > 42;

// ── the drawing floor ────────────────────────────────────────────────────
/** Radius of the round paper, and how high it lies. */
const PAPER_R = 4.9;
const TOP = 0.26;
const STEP = (PAPER_R * 2) / PAPER_SIDE;
/** Texture pixels, and how often a second it is sent to the graphics card while a line grows. */
const PIXELS = 768;
const UPLOADS = 12;

function buildFloor() {
  const k = new Kit();
  k.add(new CylinderGeometry(5.5, 5.6, 0.2, 56), STONE, 0, 0.1, 0);
  k.add(new CylinderGeometry(5.05, 5.05, 0.1, 56), "#b07f52", 0, 0.2, 0);
  k.add(new TorusGeometry(5.4, 0.07, 8, 64).rotateX(Math.PI / 2), AMBER, 0, 0.62, 0);
  for (let i = 0; i < 20; i++) {
    const a = ((i + 0.5) / 20) * Math.PI * 2;
    k.pole(0.05, 0.06, 0.46, METAL, Math.cos(a) * 5.4, 0.16, Math.sin(a) * 5.4, 8);
  }
  return k.bake();
}

/** Looks along +x, the way a Python turtle starts. */
function buildTurtle() {
  const k = new Kit();
  k.add(new SphereGeometry(0.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.08, 0.86, 1), "#2f7a55", 0, 0.2, 0);
  k.add(new CylinderGeometry(0.55, 0.5, 0.1, 20), "#d9c48a", 0, 0.18, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    k.add(new CylinderGeometry(0.13, 0.15, 0.05, 6).rotateZ(-0.75).rotateY(-a), "#5fae84", Math.cos(a) * 0.33, 0.49, Math.sin(a) * 0.31);
  }
  k.add(new CylinderGeometry(0.16, 0.18, 0.05, 6), "#5fae84", 0, 0.63, 0);
  k.add(new CapsuleGeometry(0.09, 0.16, 4, 10).rotateZ(-1.1), "#8fc07a", 0.56, 0.3, 0);
  k.add(new SphereGeometry(0.19, 16, 12), "#8fc07a", 0.74, 0.42, 0);
  for (const e of [-1, 1]) {
    k.add(new SphereGeometry(0.045, 8, 6), "#16241c", 0.87, 0.48, e * 0.1);
    for (const x of [-0.34, 0.34]) k.add(new SphereGeometry(0.17, 12, 8).scale(1.15, 0.5, 0.8), "#8fc07a", x, 0.1, e * 0.5);
  }
  k.add(new ConeGeometry(0.07, 0.24, 8).rotateZ(1.7), "#8fc07a", -0.62, 0.14, 0);
  return k.bake();
}

/** The turtle robot south of the plaza draws the picture you hung up, or the samples one after another. */
function DrawingFloor() {
  const near = useStore((s) => s.nearby === "code:turtle");
  const hung = usePlazaDrawing((s) => s.hung);
  const still = useMemo(reducedMotion, []);
  const geo = useMemo(() => ({ floor: buildFloor(), turtle: buildTurtle(), paper: new CircleGeometry(PAPER_R, 64).rotateX(-Math.PI / 2) }), []);
  const turtle = useRef<Group>(null);
  const paper = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = PIXELS;
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    return { g: canvas.getContext("2d")!, map, mat: new MeshStandardMaterial({ map, roughness: 0.9 }) };
  }, []);
  useEffect(
    () => () => {
      paper.map.dispose();
      paper.mat.dispose();
      Object.values(geo).forEach((g) => g.dispose());
    },
    [paper, geo],
  );
  const live = useRef({ painter: null as TurtlePainter | null, at: 0, rest: 0, upload: 0 });

  const begin = (ops: Op[]) => {
    const l = live.current;
    l.painter = new TurtlePainter(paper.g, ops);
    if (still) l.painter.finish();
    l.rest = 0;
    paper.map.needsUpdate = true;
  };
  const place = () => {
    const p = live.current.painter;
    const t = turtle.current;
    if (!p || !t) return;
    t.position.set(p.x * STEP, TOP + 0.02, -p.y * STEP);
    t.rotation.y = (p.heading * Math.PI) / 180;
  };
  useEffect(() => {
    begin(hung?.ops ?? SAMPLES[live.current.at].ops);
    place();
  }, [hung]);

  useFrame((_, dt) => {
    const l = live.current;
    const p = l.painter;
    if (!p || still || far(POND)) return;
    if (p.done) {
      // time to look at the finished picture
      if ((l.rest += dt) > 6) {
        if (!hung) l.at = (l.at + 1) % SAMPLES.length;
        begin(hung?.ops ?? SAMPLES[l.at].ops);
      }
      return;
    }
    p.walk(Math.min(dt, 0.1) * Math.max(170, p.length / 28));
    place();
    if ((l.upload += dt) > 1 / UPLOADS || p.done) {
      l.upload = 0;
      paper.map.needsUpdate = true;
    }
  });

  return (
    <>
      <group position={[POND[0], 0, POND[1]]}>
        <mesh geometry={geo.floor} material={furnitureMat} castShadow receiveShadow raycast={none} />
        <mesh geometry={geo.paper} material={paper.mat} position={[0, TOP, 0]} receiveShadow raycast={none} />
        <group ref={turtle} scale={1.05}>
          <mesh geometry={geo.turtle} material={furnitureMat} castShadow raycast={none} />
        </group>
      </group>
      <PlaceLabel position={[POND[0], 2.4, POND[1] - 5.6]}>
        <span>🐢</span> 거북이 그림 공방
      </PlaceLabel>
      <SpotRing at={POND_ENTRY} near={near} />
    </>
  );
}

// ── the sorting bars ─────────────────────────────────────────────────────
const BARS = 12;
const WIDE = 4.2;
const barMat = new MeshStandardMaterial({ roughness: 0.55 });
const barGeo = new BoxGeometry(WIDE / BARS - 0.07, 1, 0.42).translate(0, 0.5, 0);
const REST = new Color("#e2d8c4");
const HOT = new Color("#f0922b");
const DONE = new Color("#3f9d6c");

/** Twelve bars that sort themselves, each time in another way. */
function SortingBars() {
  const near = useStore((s) => s.nearby === "code:algo");
  const still = useMemo(reducedMotion, []);
  const bars = useRef<InstancedMesh>(null);
  const stand = useMemo(() => {
    const k = new Kit();
    k.box(WIDE + 0.6, 0.34, 1.1, STONE, 0, 0.17, 0);
    k.box(WIDE + 0.3, 0.08, 0.8, AMBER, 0, 0.36, 0);
    return k.bake();
  }, []);
  useEffect(() => () => stand.dispose(), [stand]);
  const live = useRef({ kind: 0, moments: [] as Moment[], at: 0, t: 0, x: Array.from({ length: BARS }, (_, i) => i) });
  const tools = useMemo(() => ({ o: new Object3D(), c: new Color() }), []);

  const show = (k: number) => {
    const mesh = bars.current;
    const l = live.current;
    const m = l.moments[l.at];
    if (!mesh || !m) return;
    const over = l.at === l.moments.length - 1;
    for (let n = 1; n <= BARS; n++) {
      const i = m.nums.indexOf(n);
      l.x[n - 1] += (i - l.x[n - 1]) * k;
      tools.o.position.set((l.x[n - 1] - (BARS - 1) / 2) * (WIDE / BARS), 0.4, 0);
      tools.o.scale.set(1, 0.3 + (n / BARS) * 1.9, 1);
      tools.o.updateMatrix();
      mesh.setMatrixAt(n - 1, tools.o.matrix);
      mesh.setColorAt(n - 1, tools.c.copy(over ? DONE : m.hot.includes(i) ? HOT : REST));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };
  useLayoutEffect(() => {
    const l = live.current;
    l.moments = sortMoments(SORTS[0].id, startOrder("mixed", BARS));
    // someone who wants less movement sees them sorted
    if (still) l.at = l.moments.length - 1;
    show(1);
  }, [still]);

  useFrame((_, dt) => {
    if (still || far(NEWS_POS)) return;
    const l = live.current;
    l.t += dt;
    const over = l.at === l.moments.length - 1;
    if (l.t > (over ? 4 : 0.26)) {
      l.t = 0;
      if (over) {
        l.kind = (l.kind + 1) % SORTS.length;
        l.moments = sortMoments(SORTS[l.kind].id, startOrder("mixed", BARS));
        l.at = 0;
      } else l.at++;
    }
    show(1 - Math.exp(-dt * 16));
  });
  return (
    <>
      <group position={[NEWS_POS[0], 0, NEWS_POS[1]]}>
        <mesh geometry={stand} material={furnitureMat} castShadow receiveShadow raycast={none} />
        <instancedMesh ref={bars} args={[barGeo, barMat, BARS]} castShadow frustumCulled={false} raycast={none} />
      </group>
      <PlaceLabel position={[NEWS_POS[0], 3.4, NEWS_POS[1]]}>
        <span>📊</span> 눈으로 보는 알고리즘
      </PlaceLabel>
      <SpotRing at={NEWS_ENTRY} near={near} />
    </>
  );
}

// ── the shelf of modules ─────────────────────────────────────────────────
const KIND_TONE = ["#3b7ea1", "#7a5ea8", "#d9772b", "#3d8a55", "#c0902f"];

/** One parcel for every module in lib/pyModules.ts, coloured by kind. */
function buildShelf() {
  const k = new Kit();
  const wood = "#a87648";
  k.box(2.7, 0.2, 1, STONE, 0, 0.1, 0);
  k.box(2.4, 2.6, 0.08, "#8a5f39", 0, 1.5, -0.32);
  for (const e of [-1, 1]) k.box(0.1, 2.66, 0.72, wood, e * 1.2, 1.5, 0);
  for (let i = 0; i < 4; i++) k.box(2.4, 0.08, 0.72, wood, 0, 0.26 + i * 0.84, 0);
  k.box(2.7, 0.1, 0.86, AMBER, 0, 2.87, 0);
  const rnd = seeded(7);
  PY_MODULES.forEach((m, i) => {
    const row = 2 - Math.floor(i / 6);
    const h = 0.42 + rnd() * 0.24;
    const tone = KIND_TONE[MODULE_KINDS.findIndex((x) => x.id === m.kind)];
    const x = ((i % 6) - 2.5) * 0.375;
    const y = 0.3 + row * 0.84 + h / 2;
    k.box(0.31, h, 0.46, tone, x, y, 0.04);
    k.box(0.07, h + 0.01, 0.47, "#f3e7cd", x, y, 0.04);
  });
  return k.bake();
}

function ModuleShelf() {
  const near = useStore((s) => s.nearby === "code:modules");
  const geo = useMemo(buildShelf, []);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <>
      <mesh geometry={geo} material={furnitureMat} position={[ROBOT_POS[0], 0, ROBOT_POS[1]]} castShadow receiveShadow raycast={none} />
      <PlaceLabel position={[ROBOT_POS[0], 3.6, ROBOT_POS[1]]}>
        <span>📦</span> 파이썬 모듈 책장
      </PlaceLabel>
      <SpotRing at={ROBOT_ENTRY} near={near} />
    </>
  );
}

/** What stands around the plaza of the coding hall. */
export function CodeYard() {
  return (
    <>
      <DrawingFloor />
      <SortingBars />
      <ModuleShelf />
    </>
  );
}
