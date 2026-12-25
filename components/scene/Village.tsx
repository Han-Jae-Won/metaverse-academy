"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ConeGeometry, CylinderGeometry, IcosahedronGeometry, MeshStandardMaterial, SphereGeometry, TorusGeometry, type Group } from "three";
import { JETTY, PROMENADE_GAP, PROMENADE_R, villageLanes, zoneOf, clearOfTransit, coastR, distToSegment, type Vec2 } from "@/lib/world/map";
import type { Hall } from "@/lib/halls";
import { useGraphics } from "@/lib/graphics";
import { useStore } from "@/lib/store";
import { Kit } from "./kit";
import { seeded } from "./layout";
import { ROAD_WIDTH } from "@/lib/traffic";
import { Lanes, NearLabel, RingRoad } from "./Islands";
import { PlaceLabel, SpotRing, furnitureMat } from "./Plaza";
import { useStory } from "@/lib/story";
import { LIGHT_CHAPTER } from "@/lib/storyChapters";
import { CAROUSEL, FERRIS, FIELDS, HOUSES, LIGHTHOUSE, MY_HOUSE, MY_HOUSE_ENTRY, PARASOLS, STALLS, TENTS, WINDMILL, clearOfVillage, faceIn } from "./villagePlan";

const WHITE = "#f8f3e9";
const METAL = "#2a333b";
const OAK = "#b07f52";
const STONE = "#b9b3a8";

/** Everything around the campus: cottages, market, fair, flower field and beach. */
export function Village({ hall, lampsOn }: { hall: Hall; lampsOn: boolean }) {
  const lanes = useMemo(() => villageLanes(hall.kind === "meditation"), [hall]);
  return (
    <>
      <Lanes lines={lanes} />
      <RingRoad at={[0, 0]} r={PROMENADE_R} from={PROMENADE_GAP[1]} to={360 + PROMENADE_GAP[0]} width={ROAD_WIDTH} />
      <Cottages lampsOn={lampsOn} />
      <MyHouse />
      <Market />
      <Fair lampsOn={lampsOn} />
      <Windmill />
      <FlowerField />
      <Beach lampsOn={lampsOn} />
      <Boats />
    </>
  );
}

const windowMat = new MeshStandardMaterial({ color: "#86a7b2", roughness: 0.2, metalness: 0.3, emissive: "#ffcf87" });

function Cottages({ lampsOn }: { lampsOn: boolean }) {
  const [solid, panes] = useMemo(() => {
    const k = new Kit();
    const g = new Kit();
    const rnd = seeded(77);
    HOUSES.forEach((h, i) => {
      const yaw = faceIn(h.pos);
      k.frame(h.pos, yaw);
      g.frame(h.pos, yaw);
      const front = h.d / 2;
      k.box(h.w + 0.4, 0.24, h.d + 0.4, STONE, 0, 0.12);
      k.box(h.w, h.h, h.d, h.wall, 0, 0.2 + h.h / 2);
      k.gable(h.w + 0.7, 1.9, h.d + 0.9, h.roof, 0, 0.18 + h.h);
      k.gable(h.w + 0.02, 1.55, h.d - 0.02, h.wall, 0, 0.2 + h.h);
      k.box(0.55, 1.5, 0.55, "#9c6b57", h.w * 0.27, h.h + 1.5, -h.d * 0.18);
      k.box(0.72, 0.14, 0.72, STONE, h.w * 0.27, h.h + 2.3, -h.d * 0.18);
      // door, porch and step
      k.box(1.05, 1.95, 0.1, h.roof, 0, 1.2, front + 0.02);
      k.box(1.25, 0.12, 0.8, STONE, 0, 0.1, front + 0.55);
      k.gable(1.7, 0.5, 1.1, h.roof, 0, 2.35, front + 0.35);
      const floors = h.h > 4 ? [1.5, 3.6] : [1.55];
      for (const y of floors)
        for (const e of [-1, 1]) {
          const x = e * h.w * 0.32;
          k.box(1.02, 1.12, 0.1, WHITE, x, y, front + 0.02);
          g.box(0.82, 0.92, 0.06, "#fff", x, y, front + 0.06);
          k.box(0.05, 0.92, 0.04, WHITE, x, y, front + 0.1);
          k.box(1.06, 0.2, 0.26, OAK, x, y - 0.66, front + 0.16);
          for (let f = 0; f < 4; f++) k.add(new IcosahedronGeometry(0.11, 0), ["#d6504f", "#f0c25a", "#e58fb1", "#ffffff"][(f + i) % 4], x - 0.38 + f * 0.25, y - 0.5, front + 0.18);
          // side windows
          k.box(0.1, 1, 0.95, WHITE, e * (h.w / 2 + 0.02), y, 0);
          g.box(0.06, 0.82, 0.76, "#fff", e * (h.w / 2 + 0.06), y, 0);
        }
      // picket fence and shrubs in the front garden
      for (const e of [-1, 1]) {
        for (let p = 0; p < 5; p++) k.box(0.1, 0.62, 0.06, WHITE, e * (0.95 + p * 0.4), 0.34, front + 1.7);
        k.box(1.8, 0.07, 0.05, WHITE, e * 1.75, 0.45, front + 1.66);
        for (let b = 0; b < 3; b++) k.add(new IcosahedronGeometry(0.28 + rnd() * 0.14, 1), rnd() < 0.5 ? "#6f9549" : "#5d8440", e * (1 + b * 0.62), 0.26, front + 1.05);
      }
    });
    return [k.bake(), g.bake()];
  }, []);
  windowMat.emissiveIntensity = lampsOn ? 0.95 : 0.03;
  return (
    <>
      <mesh geometry={solid} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <mesh geometry={panes} material={windowMat} raycast={() => null} />
    </>
  );
}

/** The cottage that is yours: a letterbox and bunting in your colour, and the way into "내 방". */
function MyHouse() {
  const near = useStore((s) => s.nearby === "myroom");
  const tone = useStore((s) => s.bodyColor);
  const geo = useMemo(() => {
    const h = MY_HOUSE;
    const k = new Kit().frame(h.pos, faceIn(h.pos));
    const front = h.d / 2;
    k.box(0.09, 0.95, 0.09, OAK, 1.05, 0.48, front + 2.05);
    k.box(0.36, 0.3, 0.5, tone, 1.05, 1.08, front + 2.05).box(0.38, 0.05, 0.52, WHITE, 1.05, 1.25, front + 2.05);
    k.box(0.03, 0.26, 0.05, "#d6504f", 1.26, 1.24, front + 1.95);
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * (h.w / 9);
      k.add(new ConeGeometry(0.17, 0.32, 3).rotateX(Math.PI), i % 2 ? WHITE : tone, x, 0.02 + h.h - 0.25 * (1 - ((i - 4) / 4) ** 2), front + 0.12);
    }
    return k.bake();
  }, [tone]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <>
      <mesh geometry={geo} material={furnitureMat} castShadow raycast={() => null} />
      <PlaceLabel position={[MY_HOUSE.pos[0], MY_HOUSE.h + 3, MY_HOUSE.pos[1]]} scale={20}>
        <span>🏠</span> 내 방
      </PlaceLabel>
      <SpotRing at={MY_HOUSE_ENTRY} near={near} />
    </>
  );
}

function Market() {
  const geo = useMemo(() => {
    const k = new Kit();
    const goods = [
      ["#d6504f", "#e9862f", "#7da33f"],
      ["#e9b44c", "#c98a4a", "#f4e3c1"],
      ["#e58fb1", "#f0c25a", "#ffffff"],
      ["#5b6fb0", "#7fb4bd", "#d6504f"],
      ["#8d5aa0", "#7da33f", "#e9b44c"],
    ];
    STALLS.forEach((s, i) => {
      k.frame(s.pos, faceIn(s.pos));
      k.box(2.9, 0.85, 1.1, OAK, 0, 0.43, 0.2);
      k.box(3.05, 0.08, 1.3, "#c9986a", 0, 0.9, 0.2);
      for (const x of [-1.4, 1.4]) for (const z of [-0.85, 0.85]) k.pole(0.05, 0.06, z > 0 ? 2.2 : 2.7, METAL, x, 0, z, 6);
      for (let n = 0; n < 7; n++) k.box(0.46, 0.06, 2.3, n % 2 ? WHITE : s.color, -1.38 + n * 0.46, 2.45, 0.1, 0.28);
      for (let n = 0; n < 7; n++) k.box(0.46, 0.26, 0.04, n % 2 ? WHITE : s.color, -1.38 + n * 0.46, 2.0, 1.22);
      goods[i].forEach((c, b) => {
        k.box(0.8, 0.16, 0.8, "#8a5f3a", -0.95 + b * 0.95, 1.0, 0.25);
        for (let n = 0; n < 9; n++) k.add(new IcosahedronGeometry(0.13, 1), c, -1.2 + b * 0.95 + (n % 3) * 0.25, 1.16, 0.02 + Math.floor(n / 3) * 0.24);
      });
    });
    return k.bake();
  }, []);
  return (
    <>
      <mesh geometry={geo} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <NearLabel at={STALLS[2].pos} y={4}>
        <span>🧺</span> 시장 골목
      </NearLabel>
    </>
  );
}

const CABINS = 10;
const WHEEL_R = 6.6;
const HUB_Y = 8;
const CABIN_TONES = ["#c8553d", "#e9b44c", "#2f7f79", "#5b6fb0", "#e58fb1"];

/** Ferris wheel, carousel and striped tents. */
function Fair({ lampsOn }: { lampsOn: boolean }) {
  const wheel = useRef<Group>(null);
  const cabins = useRef<Group>(null);
  const ride = useRef<Group>(null);
  const m = useMemo(() => {
    const rim = new Kit();
    for (const z of [-0.75, 0.75]) {
      for (const r of [WHEEL_R, WHEEL_R * 0.62]) rim.add(new TorusGeometry(r, 0.09, 6, 48), WHITE, 0, 0, z);
      for (let i = 0; i < CABINS; i++) {
        const g = new CylinderGeometry(0.05, 0.05, WHEEL_R, 5).translate(0, WHEEL_R / 2, 0).rotateZ((i / CABINS) * Math.PI * 2);
        rim.add(g, i % 2 ? "#e9b44c" : "#c8553d", 0, 0, z);
      }
    }
    for (let i = 0; i < CABINS; i++) {
      const a = (i / CABINS) * Math.PI * 2;
      rim.box(0.1, 0.1, 1.6, METAL, Math.sin(a) * WHEEL_R, Math.cos(a) * WHEEL_R, 0);
    }
    rim.add(new CylinderGeometry(0.5, 0.5, 2.2, 16).rotateX(Math.PI / 2), "#c8553d");
    const bulbs = new Kit();
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      for (const z of [-0.86, 0.86]) bulbs.add(new SphereGeometry(0.1, 6, 5), "#fff1cf", Math.sin(a) * WHEEL_R, Math.cos(a) * WHEEL_R, z);
    }
    const cabin = CABIN_TONES.map((c) =>
      new Kit().box(1.15, 0.6, 1, c, 0, -0.95).box(1.2, 0.1, 1.05, c, 0, -0.02).box(0.07, 0.9, 0.07, WHITE, -0.5, -0.45, 0).box(0.07, 0.9, 0.07, WHITE, 0.5, -0.45, 0).bake(),
    );
    const base = new Kit().frame(FERRIS, faceIn(FERRIS));
    base.pole(4.2, 4.4, 0.24, STONE, 0, 0, 0, 32);
    for (const z of [-1.35, 1.35])
      for (const e of [-1, 1]) base.add(new CylinderGeometry(0.14, 0.2, 8.6, 8).translate(0, -4.3, 0).rotateZ(e * 0.36), "#3f7d92", 0, HUB_Y, z);
    TENTS.forEach((t) => {
      base.frame(t.pos, faceIn(t.pos));
      const n = 12;
      for (let i = 0; i < n; i++) {
        const c = i % 2 ? WHITE : t.color;
        const a = (i / n) * Math.PI * 2;
        const w = (Math.PI * 2) / n;
        base.add(new CylinderGeometry(2.6, 2.6, 2.2, 2, 1, true, a, w), c, 0, 1.1, 0);
        base.add(new CylinderGeometry(0.06, 3.1, 1.9, 2, 1, true, a, w), c, 0, 3.1, 0);
      }
      base.pole(0.04, 0.04, 1, METAL, 0, 4, 0, 5);
      base.box(0.7, 0.4, 0.04, t.color, 0.37, 4.78, 0);
      base.box(1.3, 1.8, 0.1, "#4a3428", 0, 0.9, 2.52);
    });
    base.frame(CAROUSEL).pole(4, 4.2, 0.3, STONE, 0, 0, 0, 32);

    const top = new Kit();
    top.pole(0.55, 0.65, 3.2, "#e9b44c", 0, 0.3, 0, 16);
    top.pole(3.6, 3.6, 0.1, "#d9b98f", 0, 0.3, 0, 32);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const c = i % 2 ? WHITE : "#c8553d";
      top.add(new CylinderGeometry(0.1, 3.9, 1.5, 2, 1, true, a, Math.PI / 8), c, 0, 4.4, 0);
      top.add(new CylinderGeometry(3.9, 3.9, 0.45, 2, 1, true, a, Math.PI / 8), i % 2 ? "#e9b44c" : "#2f7f79", 0, 3.45, 0);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const y = i % 2 ? 1.25 : 1.55;
      top.frame([Math.cos(a) * 2.8, Math.sin(a) * 2.8], -a);
      top.pole(0.04, 0.04, 3, "#e9b44c", 0, 0.35, 0, 5);
      const c = ["#f4efe4", "#c9986a", "#8a99a6", "#e8d1b0"][i % 4];
      top.add(new SphereGeometry(0.36, 10, 8).scale(0.8, 0.8, 1.5), c, 0, y, 0);
      top.box(0.24, 0.7, 0.28, c, 0, y + 0.4, 0.48, 0.45);
      top.box(0.24, 0.26, 0.5, c, 0, y + 0.72, 0.72, 0.3);
      top.box(0.5, 0.1, 0.45, CABIN_TONES[i % 5], 0, y + 0.3, -0.05);
      for (const lx of [-0.16, 0.16]) for (const lz of [-0.34, 0.34]) top.box(0.09, 0.6, 0.09, c, lx, y - 0.45, lz);
    }
    return { rim: rim.bake(), bulbs: bulbs.bake(), cabin, base: base.bake(), top: top.bake() };
  }, []);
  useFrame(({ clock }) => {
    const a = clock.elapsedTime * 0.16;
    if (wheel.current) wheel.current.rotation.z = -a;
    cabins.current?.children.forEach((c, i) => {
      const t = a + (i / CABINS) * Math.PI * 2;
      c.position.set(Math.sin(t) * WHEEL_R, Math.cos(t) * WHEEL_R, 0);
    });
    if (ride.current) ride.current.rotation.y = clock.elapsedTime * 0.45;
  });
  return (
    <>
      <mesh geometry={m.base} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <group position={[FERRIS[0], HUB_Y, FERRIS[1]]} rotation={[0, faceIn(FERRIS), 0]}>
        <group ref={wheel}>
          <mesh geometry={m.rim} material={furnitureMat} castShadow raycast={() => null} />
          <mesh geometry={m.bulbs} raycast={() => null}>
            <meshStandardMaterial vertexColors emissive="#ffd48a" emissiveIntensity={lampsOn ? 2.4 : 0.3} />
          </mesh>
        </group>
        <group ref={cabins}>
          {Array.from({ length: CABINS }).map((_, i) => (
            <mesh key={i} geometry={m.cabin[i % m.cabin.length]} material={furnitureMat} castShadow raycast={() => null} />
          ))}
        </group>
      </group>
      <group ref={ride} position={[CAROUSEL[0], 0, CAROUSEL[1]]}>
        <mesh geometry={m.top} material={furnitureMat} castShadow raycast={() => null} />
      </group>
      <NearLabel at={FERRIS} y={16.4} within={50}>
        <span>🎡</span> 놀이동산
      </NearLabel>
    </>
  );
}

function Windmill() {
  const sails = useRef<Group>(null);
  const [tower, blades] = useMemo(() => {
    const k = new Kit().frame(WINDMILL);
    k.pole(2.5, 2.7, 0.4, STONE, 0, 0, 0, 24);
    k.pole(1.5, 2.2, 6.4, WHITE, 0, 0.4, 0, 16);
    k.pole(1.95, 1.95, 0.14, OAK, 0, 3.1, 0, 16);
    k.cone(1.8, 1.7, "#a8483a", 0, 6.8, 0, 16);
    k.box(1, 1.8, 0.2, OAK, 0, 1.3, 2.05);
    k.box(0.6, 0.7, 0.15, "#7fa3b3", 0, 4.6, 1.72);
    k.add(new CylinderGeometry(0.16, 0.16, 1.4, 10).rotateX(Math.PI / 2), METAL, 0, 6.2, 1.9);
    const b = new Kit();
    for (let i = 0; i < 4; i++) {
      const turn = (g: ReturnType<typeof slat>) => g.rotateZ((i * Math.PI) / 2);
      b.add(turn(slat(0.12, 4.4, 0.1, 0, 2.2)), OAK);
      b.add(turn(slat(0.95, 3.3, 0.04, 0.5, 2.6)), "#f4e3c1");
      for (let r = 0; r < 5; r++) b.add(turn(slat(1.05, 0.06, 0.08, 0.5, 1.1 + r * 0.75)), OAK);
    }
    b.add(new SphereGeometry(0.28, 10, 8), "#c8553d");
    return [k.bake(), b.bake()];
  }, []);
  useFrame(({ clock }) => {
    if (sails.current) sails.current.rotation.z = -clock.elapsedTime * 0.55;
  });
  return (
    <>
      <mesh geometry={tower} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <group ref={sails} position={[WINDMILL[0], 6.2, WINDMILL[1] + 2.65]}>
        <mesh geometry={blades} material={furnitureMat} castShadow raycast={() => null} />
      </group>
      <NearLabel at={WINDMILL} y={12} within={46}>
        <span>🌷</span> 풍차 꽃밭
      </NearLabel>
    </>
  );
}
const slat = (w: number, h: number, d: number, x: number, y: number) => new CylinderGeometry(0.5, 0.5, 1, 4).rotateY(Math.PI / 4).scale(w * Math.SQRT2, h, d * Math.SQRT2).translate(x, y, 0);

/** Tulips in rows of colour. */
function FlowerField() {
  const shadows = useGraphics((s) => s.quality) === "high";
  const [soil, tulips] = useMemo(() => {
    const k = new Kit();
    const t = new Kit();
    const rnd = seeded(303);
    const tones = ["#d6504f", "#f0c25a", "#e58fb1", "#f7f2e6", "#8d5aa0", "#e9862f"];
    for (const [x0, x1, z0, z1] of FIELDS) {
      let row = 0;
      for (let z = z0 + 0.5; z <= z1 - 0.4; z += 1.1, row++) {
        k.frame([(x0 + x1) / 2, z]);
        k.box(x1 - x0, 0.16, 0.72, "#6b4f35", 0, 0.08);
        k.box(x1 - x0 - 0.1, 0.22, 0.5, "#5d8440", 0, 0.24);
        for (let x = x0 + 0.25; x < x1; x += 0.36)
          for (const e of [-0.16, 0.16]) {
            t.frame([x + (rnd() - 0.5) * 0.12, z + e]);
            t.add(new IcosahedronGeometry(0.13, 0).scale(1, 1.35, 1), tones[row % tones.length], 0, 0.5 + rnd() * 0.12, 0);
          }
      }
    }
    return [k.bake(), t.bake()];
  }, []);
  return (
    <>
      <mesh geometry={soil} material={furnitureMat} receiveShadow raycast={() => null} />
      <mesh geometry={tulips} material={furnitureMat} castShadow={shadows} raycast={() => null} />
    </>
  );
}

function Beach({ lampsOn }: { lampsOn: boolean }) {
  // dark until the village story gets it going again
  const lit = useStory((s) => s.done.includes(LIGHT_CHAPTER));
  const [geo, lamp] = useMemo(() => {
    const k = new Kit();
    PARASOLS.forEach((p, i) => {
      k.frame(p, faceIn(p) + Math.PI);
      const c = ["#c8553d", "#2f7f79", "#e9b44c"][i % 3];
      k.pole(0.05, 0.05, 2.5, WHITE, 0, 0, 0, 6);
      for (let n = 0; n < 10; n++) k.add(new CylinderGeometry(0.05, 1.5, 0.6, 2, 1, true, (n / 10) * Math.PI * 2, Math.PI / 5), n % 2 ? WHITE : c, 0, 2.5, 0);
      // lounger and towel
      k.box(0.8, 0.1, 1.7, OAK, 1.3, 0.35, 0);
      k.box(0.8, 0.1, 0.8, OAK, 1.3, 0.6, -1.05, 0.7);
      for (const z of [-0.6, 0.6]) k.box(0.7, 0.32, 0.08, OAK, 1.3, 0.16, z);
      k.box(0.95, 0.03, 1.8, c, -1.5, 0.02, 0.1);
      k.add(new SphereGeometry(0.24, 12, 8), i % 2 ? "#e9b44c" : "#d6504f", -0.6, 0.24, 1);
    });
    // lighthouse
    k.frame(LIGHTHOUSE);
    k.pole(2, 2.2, 0.5, STONE, 0, 0, 0, 20);
    for (let i = 0; i < 6; i++) k.pole(1.35 - i * 0.09, 1.44 - i * 0.09, 1.35, i % 2 ? WHITE : "#c8553d", 0, 0.5 + i * 1.35, 0, 20);
    k.pole(1.25, 1.1, 0.2, METAL, 0, 8.6, 0, 20);
    k.pole(0.8, 0.8, 0.16, METAL, 0, 10.1, 0, 16);
    k.cone(0.95, 0.8, "#c8553d", 0, 10.2, 0, 16);
    // jetty for the sailing boats
    k.frame([0, JETTY.from]);
    for (let i = 0; i < 24; i++) k.box(JETTY.half * 2, 0.1, 0.56, i % 3 ? "#ad7f55" : "#c2946a", 0, 0, 0.28 + i * 0.62);
    for (const z of [0.4, 4.6, 8.8, 13]) for (const e of [-1, 1]) k.pole(0.12, 0.14, 2.5, "#7f5539", e * (JETTY.half + 0.05), -1.9, z, 7);
    const l = new Kit().frame(LIGHTHOUSE).pole(0.6, 0.6, 1.3, "#fff1cf", 0, 8.8, 0, 14);
    return [k.bake(), l.bake()];
  }, []);
  return (
    <>
      <mesh geometry={geo} material={furnitureMat} castShadow receiveShadow raycast={() => null} />
      <mesh geometry={lamp} raycast={() => null}>
        <meshStandardMaterial vertexColors emissive="#ffd48a" emissiveIntensity={!lit ? 0 : lampsOn ? 3 : 0.6} />
      </mesh>
      <NearLabel at={[0, -70]} y={4.4} within={40}>
        <span>🏖️</span> 바닷가
      </NearLabel>
    </>
  );
}

const BOATS: { at: Vec2; yaw: number; tone: string; roam: number }[] = [
  { at: [-4.2, -78], yaw: -0.4, tone: "#2f7f79", roam: 0 },
  { at: [26, -96], yaw: 1.2, tone: "#e9b44c", roam: 9 },
  { at: [92, -44], yaw: 2.2, tone: "#5b6fb0", roam: 12 },
  { at: [-30, -96], yaw: 1.5, tone: "#c8553d", roam: 14 },
];

/** Little sailing boats: one at the jetty, the rest drifting off shore. */
function Boats() {
  const g = useRef<Group>(null);
  const hulls = useMemo(
    () =>
      BOATS.map((b) => {
        const k = new Kit();
        k.add(new SphereGeometry(1, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(0.85, 0.75, 2.2), b.tone, 0, 0.45, 0);
        k.add(new CylinderGeometry(1, 1, 0.08, 20).scale(0.85, 1, 2.2), "#d9b98f", 0, 0.46, 0);
        k.pole(0.05, 0.06, 4.6, OAK, 0, 0.45, 0.3, 6);
        k.add(new CylinderGeometry(0.01, 1.6, 3.6, 2, 1, true, 0, 0.9).rotateY(-0.45 + Math.PI).translate(0, 0, 0.25), WHITE, 0, 2.9, 0);
        k.box(0.5, 0.3, 0.03, b.tone, 0.27, 4.85, 0.3);
        return k.bake();
      }),
    [],
  );
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    g.current?.children.forEach((c, i) => {
      const b = BOATS[i];
      const u = t * 0.05 + i;
      c.position.set(b.at[0] + Math.sin(u) * b.roam, -0.38 + Math.sin(t * 1.1 + i) * 0.06, b.at[1] + Math.cos(u) * b.roam);
      c.rotation.set(Math.sin(t * 0.9 + i) * 0.03, b.roam ? u + Math.PI / 2 : b.yaw, Math.sin(t * 0.8 + i) * 0.05);
    });
  });
  return (
    <group ref={g}>
      {hulls.map((h, i) => (
        <mesh key={i} geometry={h} material={sailMat} raycast={() => null} />
      ))}
    </group>
  );
}
const sailMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: 2 });

/** Room for trees in the outer village: open lawn away from lanes, props and transit. */
export function villageLawn(pond: boolean) {
  const lanes = villageLanes(pond);
  const village = zoneOf("village");
  return (x: number, z: number, gap: number) =>
    Math.hypot(x, z) < coastR(village, Math.atan2(z, x)) - 9 &&
    clearOfVillage(x, z, gap) &&
    clearOfTransit(x, z, gap) &&
    lanes.every((l) => l.every((p, i) => !i || distToSegment(x, z, l[i - 1], p) > gap + 1.3));
}
