"use client";

import { forwardRef, useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BoxGeometry, BufferAttribute, BufferGeometry, CapsuleGeometry, Color, CylinderGeometry, DoubleSide, LatheGeometry, Matrix4, MeshStandardMaterial, Quaternion, Shape, Skeleton, Sphere, SphereGeometry, Vector2, Vector3, type Bone, type Group, type SkinnedMesh } from "three";
import { bake, type Part } from "./bake";
import type { HatId, Look } from "@/lib/shop";
import type { Emote } from "@/lib/store";
import { REST, newIdle, stepIdle, type IdlePace, type IdleState } from "@/lib/idle";
import { reducedMotion } from "@/lib/motion";

type Props = {
  color: string;
  hat: HatId;
  look?: Look;
  emote?: Emote;
  /** 0..1 — how fast the avatar is walking, drives the leg/arm swing. */
  speedRef?: React.RefObject<number>;
  /** Angle of the golf club during the "golf" pose: below zero is the backswing. In the "band" pose, which hand strikes and how hard: see strike(). */
  swingRef?: React.RefObject<number>;
  /** Do small random gestures while standing still, at this pace. */
  idle?: IdlePace;
};

const HIP = 0.88;
const KNEE = 0.41;
const NECK = 1.62;
const HEAD = 0.74;
const SKIN = "#e3b48f";
const TROUSERS = "#38404c";

/** Body parts shared by everyone. Only the shirt takes the student's own colour. */
const person = (() => {
  const v = (x: number, y: number) => new Vector2(x, y);
  // jacket: hem, waist, chest, shoulders, collar
  const torso = new LatheGeometry([v(0, 0.8), v(0.27, 0.8), v(0.305, 0.83), v(0.285, 1.0), v(0.3, 1.18), v(0.335, 1.36), v(0.325, 1.47), v(0.26, 1.56), v(0.15, 1.61), v(0.14, 1.67), v(0.11, 1.68), v(0.09, 1.6)], 24).scale(1.06, 1, 0.72);
  // hangs with a slight bend at the elbow, swelling at the shoulder and gathered at the cuff
  const sleeve = new LatheGeometry([v(0, -0.6), v(0.065, -0.6), v(0.078, -0.57), v(0.078, -0.4), v(0.086, -0.28), v(0.092, -0.1), v(0.096, 0), v(0.07, 0.07), v(0, 0.095)], 12);
  const pos = sleeve.getAttribute("position");
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) + Math.max(0, -pos.getY(i) - 0.25) ** 2 * 0.7);
  sleeve.computeVertexNormals();
  const ball = (r: number, sx = 1, sy = 1, sz = 1) => new SphereGeometry(r, 14, 10).scale(sx, sy, sz);
  return {
    torso,
    sleeve,
    hand: bake([
      { geo: ball(0.07, 0.8, 1.15, 1), color: SKIN, at: [0, -0.66, 0.1], surf: "paint" },
      { geo: ball(0.028, 1, 1.7, 1), color: SKIN, at: [0, -0.64, 0.17], rot: [-0.5, 0, 0], surf: "paint" },
    ]),
    head: bake([
      { geo: new SphereGeometry(0.38, 28, 20).scale(0.92, 1.04, 0.96), color: SKIN, at: [0, 1.96, 0] },
      { geo: new CylinderGeometry(0.15, 0.17, 0.3, 14), color: SKIN, at: [0, 1.58, -0.02] },
      { geo: ball(0.05, 0.8, 1, 1.2), color: "#d9a580", at: [0, 1.92, 0.365] },
      ...[-1, 1].flatMap((e): Part[] => [
        { geo: ball(0.075, 0.5, 1.15, 0.85), color: "#dba883", at: [e * 0.345, 1.95, -0.01] },
        { geo: ball(0.06, 1, 0.78, 0.5), color: "#f7f4ee", at: [e * 0.13, 2.0, 0.325] },
        { geo: ball(0.036, 1, 1.05, 0.6), color: "#2b1d16", at: [e * 0.128, 2.0, 0.35] },
        { geo: new CapsuleGeometry(0.014, 0.1, 3, 6).rotateZ(Math.PI / 2 - e * 0.12), color: "#3a2a22", at: [e * 0.13, 2.09, 0.335] },
      ]),
      { geo: new CapsuleGeometry(0.014, 0.09, 3, 6).rotateZ(Math.PI / 2), color: "#b4695a", at: [0, 1.81, 0.335] },
    ]),
    thigh: bake([{ geo: new CylinderGeometry(0.13, 0.098, KNEE + 0.06, 12).translate(0, -KNEE / 2 + 0.02, 0), color: TROUSERS }]),
    shin: bake([
      { geo: new SphereGeometry(0.098, 12, 8), color: TROUSERS },
      { geo: new CylinderGeometry(0.098, 0.088, 0.36, 12).translate(0, -0.18, 0), color: TROUSERS },
      { geo: ball(0.1, 0.82, 0.62, 1.55), color: "#2c2522", at: [0, -0.4, 0.05] },
      { geo: new BoxGeometry(0.15, 0.04, 0.29), color: "#d8d3ca", at: [0, -0.45, 0.05] },
    ]),
  };
})();
const HAIR = "#3a2a22";
/** Default haircut, shown whenever no hat covers the head. Sits in the head's own frame. */
const hairGeo = bake([
  { geo: new SphereGeometry(0.415, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.53), color: HAIR, at: [0, 2.0, -0.035], rot: [-0.42, 0, 0] },
  { geo: new SphereGeometry(0.25, 14, 10).scale(1, 0.42, 0.62), color: HAIR, at: [0.1, 2.26, 0.2], rot: [0.5, 0, -0.35] },
]);

/** The joints a body part can hang from, in the order the skeleton lists them. */
const JOINT = { body: 0, armL: 1, armR: 2, head: 3, legL: 4, kneeL: 5, legR: 6, kneeR: 7 } as const;

/**
 * The whole body as one mesh that bends at the joints, so a person costs one draw instead of thirteen.
 * Every part is given in the frame of its joint. The shirts differ only in the colour attribute.
 */
const figure = (withHair: boolean) => {
  const parts: [keyof typeof JOINT, BufferGeometry, boolean?][] = [
    ["body", person.torso, true],
    ["armL", person.sleeve, true],
    ["armR", person.sleeve, true],
    ["armL", person.hand],
    ["armR", person.hand],
    ["head", person.head],
    ["legL", person.thigh],
    ["legR", person.thigh],
    ["kneeL", person.shin],
    ["kneeR", person.shin],
  ];
  if (withHair) parts.push(["head", hairGeo]);
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const joint: number[] = [];
  const shirt: boolean[] = [];
  for (const [name, geo, dyed = false] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const c = g.getAttribute("color");
    const n = g.getAttribute("position").count;
    pos.push(...(g.getAttribute("position").array as Float32Array));
    nor.push(...(g.getAttribute("normal").array as Float32Array));
    for (let k = 0; k < n; k++) {
      if (dyed || !c) col.push(1, 1, 1);
      else col.push(c.getX(k), c.getY(k), c.getZ(k));
      joint.push(JOINT[name], 0, 0, 0);
      shirt.push(dyed);
    }
  }
  const n = shirt.length;
  const weight = new Float32Array(n * 4);
  for (let k = 0; k < n; k++) weight[k * 4] = 1;
  return {
    position: new BufferAttribute(new Float32Array(pos), 3),
    normal: new BufferAttribute(new Float32Array(nor), 3),
    skinIndex: new BufferAttribute(new Uint8Array(joint), 4),
    skinWeight: new BufferAttribute(weight, 4),
    col,
    shirt,
  };
};
const figures = new Map<boolean, ReturnType<typeof figure>>();
const dressed = new Map<string, BufferGeometry>();
function bodyGeo(color: string, hair: boolean) {
  const key = `${color}${hair}`;
  const hit = dressed.get(key);
  if (hit) return hit;
  let f = figures.get(hair);
  if (!f) figures.set(hair, (f = figure(hair)));
  const c = new Color(color);
  const col = new Float32Array(f.col);
  f.shirt.forEach((on, k) => on && c.toArray(col, k * 3));
  const g = new BufferGeometry();
  g.setAttribute("position", f.position);
  g.setAttribute("normal", f.normal);
  g.setAttribute("skinIndex", f.skinIndex);
  g.setAttribute("skinWeight", f.skinWeight);
  g.setAttribute("color", new BufferAttribute(col, 3));
  dressed.set(key, g);
  return g;
}
const NO_TURN = new Matrix4();
const at = new Vector3();
const FAR_OFF = 35 * 35;
/** Room for any pose, round the hips. */
const REACH = new Sphere(new Vector3(0, 1.3, 0), 2.4);

const personMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });

/** A student with natural proportions. The parent controls position/rotation. */
export const Avatar = forwardRef<Group, Props>(function Avatar({ color, hat, look, emote, speedRef, swingRef, idle }, ref) {
  const body = useRef<Group>(null);
  const armL = useRef<Group>(null);
  const armR = useRef<Group>(null);
  const legL = useRef<Group>(null);
  const legR = useRef<Group>(null);
  const kneeL = useRef<Group>(null);
  const kneeR = useRef<Group>(null);
  const onFace = look?.acc === "glasses" || look?.acc === "sunglasses";
  const onBack = look?.acc === "backpack" || look?.acc === "cape";
  const t = useRef(0);
  const emoteT = useRef(0);
  const lastEmote = useRef<Emote>(null);
  const heart = useRef<Group>(null);
  const flap = useRef<Group>(null);
  const balloon = useRef<Group>(null);
  const idling = useRef<IdleState | null>(null);
  const club = useRef<Group>(null);
  const pose = useRef({ ...REST });
  const head = useRef<Group>(null);
  const skin = useRef<SkinnedMesh>(null);
  useLayoutEffect(() => {
    const m = skin.current;
    if (!m) return;
    const joints = [body, armL, armR, head, legL, kneeL, legR, kneeR].map((r) => r.current!);
    const skeleton = new Skeleton(joints as unknown as Bone[], joints.map(() => NO_TURN));
    m.boundingSphere = REACH.clone();
    m.bind(skeleton, NO_TURN);
    return () => skeleton.dispose();
  }, []);

  const late = useRef(0);
  useFrame(({ camera }, raw) => {
    // far away the limbs move at a third of the rate
    late.current += raw;
    const m = skin.current;
    if (m && camera.position.distanceToSquared(at.setFromMatrixPosition(m.matrixWorld)) > FAR_OFF && late.current < 0.05) return;
    const dt = late.current;
    late.current = 0;
    const speed = speedRef?.current ?? 0;
    t.current += dt * (4 + speed * 8);
    if (emote !== lastEmote.current) {
      lastEmote.current = emote ?? null;
      emoteT.current = 0;
    }
    emoteT.current += dt;
    const swing = Math.sin(t.current) * 0.7 * speed;
    let legX = swing,
      bx = 0,
      bz = 0;
    let al = -swing,
      ar = swing,
      alz = 0.15,
      arz = -0.15,
      by = 0,
      bry = 0,
      spread = 0;
    const e = emoteT.current;
    const p = pose.current;
    if (idle && !emote && !reducedMotion()) {
      idling.current ??= newIdle(idle);
      stepIdle(idling.current, Math.min(dt, 0.1), speed < 0.05, idle, p);
      al += p.al;
      ar += p.ar;
      alz = p.alz;
      arz = p.arz;
      by = p.by;
      bx = p.bx;
      bry = p.bry;
      bz = p.bz;
    } else {
      Object.assign(p, REST);
      idling.current = null;
    }
    switch (emote) {
      case "wave":
        ar = -Math.PI + 0.2;
        arz = -0.4 + Math.sin(e * 14) * 0.4;
        break;
      case "jump":
        by = Math.abs(Math.sin(e * 6)) * 1.0;
        al = ar = -Math.PI * 0.9;
        break;
      case "spin":
        bry = e * 10;
        alz = 1.2;
        arz = -1.2;
        break;
      case "dance":
        bz = Math.sin(e * 9) * 0.18;
        bry = Math.sin(e * 4.5) * 0.6;
        by = Math.abs(Math.sin(e * 9)) * 0.15;
        al = -2.6 + Math.sin(e * 9) * 0.5;
        ar = -2.6 - Math.sin(e * 9) * 0.5;
        alz = 0.5;
        arz = -0.5;
        break;
      case "cheer":
        al = ar = -Math.PI + 0.25;
        alz = 0.35 + Math.sin(e * 16) * 0.25;
        arz = -0.35 - Math.sin(e * 16) * 0.25;
        by = Math.abs(Math.sin(e * 8)) * 0.4;
        break;
      case "bow":
        bx = Math.min(1, e * 4) * 0.45 * (e < 1.2 ? 1 : Math.max(0, 1 - (e - 1.2) * 4));
        al = ar = 0.2;
        break;
      case "sit":
        by = -0.64;
        legX = -1.45;
        al = ar = -0.5;
        break;
      case "fish":
        ar = -1.15 + Math.sin(e * 1.6) * 0.03;
        arz = 0.1;
        al = -0.95;
        alz = -0.55;
        break;
      case "surf":
        // side on, knees bent, arms out for balance
        by = -0.12;
        bx = 0.14;
        bz = Math.sin(e * 2.6) * 0.07;
        al = ar = 0.15;
        alz = 1.3 + Math.sin(e * 3.1) * 0.16;
        arz = -1.3 + Math.sin(e * 3.1 + 0.6) * 0.16;
        spread = 0.42;
        break;
      case "swim": {
        // prone on the water: freestyle strokes and flutter kick
        const pace = 3.2 + speed * 5.2;
        by = -0.45 + Math.sin(e * 2.4) * 0.05;
        bx = 1.22;
        bz = Math.sin(e * pace) * 0.14;
        al = -2.35 + Math.sin(e * pace) * 0.85;
        ar = -2.35 - Math.sin(e * pace) * 0.85;
        alz = 0.32;
        arz = -0.32;
        legX = Math.sin(e * pace * 1.7) * 0.42;
        break;
      }
      case "golf": {
        // hands together, arms and club swinging as one
        const a = swingRef?.current ?? 0;
        al = ar = -0.62;
        alz = 0.52 + a;
        arz = -0.52 + a;
        bry = a * 0.45;
        bx = 0.12;
        if (club.current) club.current.rotation.z = a;
        break;
      }
      case "band": {
        const hit = swingRef?.current ?? 0;
        al = -1.05 + Math.max(0, -hit) * 0.4;
        ar = -1.05 + Math.max(0, hit) * 0.4;
        alz = 0.12;
        arz = -0.12;
        // sways along
        bz = Math.sin(e * 2.6) * 0.045;
        by = Math.abs(hit) * 0.05;
        break;
      }
      case "heart":
        al = -1.9;
        ar = -1.9;
        alz = -0.6;
        arz = 0.6;
        break;
      case "clap": {
        const c = Math.sin(e * 18) * 0.25;
        al = ar = -1.3;
        alz = -0.35 + c;
        arz = 0.35 - c;
        break;
      }
    }
    if (armL.current && armR.current) {
      armL.current.rotation.set(al, 0, alz);
      armR.current.rotation.set(ar, 0, arz);
    }
    const lift = Math.abs(Math.sin(t.current)) * 0.05 * speed;
    const lying = emote === "swim";
    if (legL.current && legR.current) {
      const l = emote === "sit" || lying ? legX : swing + p.ll + spread;
      const r = emote === "sit" ? legX : lying ? -legX : -swing + p.lr - spread;
      // in the water the legs trail straight behind the body
      const lean = lying ? bx : 0;
      legL.current.rotation.x = l + lean;
      legR.current.rotation.x = r + lean;
      const sy = emote === "sit" ? 0.18 : lying ? by + HIP * Math.cos(bx) : HIP + p.by + lift;
      legL.current.position.y = legR.current.position.y = sy;
      legL.current.position.z = legR.current.position.z = lying ? HIP * Math.sin(bx) : 0;
      // the leg swinging forward folds, the one pushing off stays nearly straight
      const fold = (dir: number) => (emote === "sit" ? 0.12 : emote === "surf" ? 0.5 : 0.04 + speed * Math.max(0, Math.cos(t.current) * dir) * 1.05);
      if (kneeL.current && kneeR.current) {
        kneeL.current.rotation.x = fold(-1);
        kneeR.current.rotation.x = fold(1);
      }
    }
    if (body.current) {
      // bend at the hips; poses that hold something keep their old pivot so the hands still meet it
      const fixed = lying || emote === "golf" || emote === "fish" || emote === "band" || emote === "surf";
      body.current.position.set(fixed ? 0 : HIP * Math.sin(bz), by + lift + (fixed ? 0 : HIP * (1 - Math.cos(bx) * Math.cos(bz))), fixed ? 0 : -HIP * Math.sin(bx));
      body.current.rotation.set(bx + (fixed ? 0 : speed * 0.07), bry, bz);
    }
    if (heart.current) {
      heart.current.visible = emote === "heart";
      if (emote === "heart") {
        heart.current.position.y = 2.7 + e * 0.9;
        heart.current.scale.setScalar(Math.max(0.01, 1 - e * 0.45) * (1 + Math.sin(e * 12) * 0.1));
      }
    }
    if (flap.current) {
      const f = Math.sin(t.current * 0.8 + e) * 0.25;
      flap.current.children[0].rotation.y = -0.5 - f;
      flap.current.children[1].rotation.y = 0.5 + f;
    }
    if (balloon.current) {
      balloon.current.rotation.z = Math.sin(t.current * 0.4) * 0.12;
      balloon.current.rotation.x = Math.sin(t.current * 0.3) * 0.08 - speed * 0.25;
    }
  });

  return (
    <group ref={ref}>
      <skinnedMesh ref={skin} geometry={bodyGeo(color, hat === "none")} material={personMat} castShadow receiveShadow dispose={null} />
      <group ref={body}>
        {/* arms pivot at shoulders */}
        <group ref={armL} position={[-0.325, 1.44, 0]} />
        <group ref={armR} position={[0.325, 1.44, 0]} />
        {/* head, hair, hats and glasses are drawn big and shrunk to a natural size about the neck */}
        <group ref={head} position={[0, NECK * (1 - HEAD), 0]} scale={HEAD}>
          <Hat hat={hat} />
          {onFace && <Accessory kind={look?.acc} flap={flap} balloon={balloon} />}
        </group>
        {/* the chest is flatter than it is wide */}
        <group scale={[0.86, 1, 0.7]}>
          <Outfit kind={look?.outfit} />
        </group>
        {!onFace && (
          <group scale={onBack ? [0.86, 1, 0.74] : 1}>
            <Accessory kind={look?.acc} flap={flap} balloon={balloon} />
          </group>
        )}
        {emote === "fish" && <Rod />}
        {emote === "golf" && (
          <group ref={club} position={[0, 1.4, 0]}>
            <Club />
          </group>
        )}
        {/* floating heart for the heart emote */}
        <group ref={heart} visible={false}>
          <mesh position={[-0.12, 0, 0]}>
            <sphereGeometry args={[0.17, 12, 10]} />
            <meshStandardMaterial color="#f43f5e" emissive="#e11d48" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0.12, 0, 0]}>
            <sphereGeometry args={[0.17, 12, 10]} />
            <meshStandardMaterial color="#f43f5e" emissive="#e11d48" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0, -0.17, 0]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.27, 0.32, 4]} />
            <meshStandardMaterial color="#f43f5e" emissive="#e11d48" emissiveIntensity={0.5} />
          </mesh>
        </group>
      </group>
      {/* legs pivot at hips, and bend at the knee */}
      <group ref={legL} position={[-0.13, HIP, 0]}>
        <group ref={kneeL} position={[0, -KNEE, 0]} />
      </group>
      <group ref={legR} position={[0.13, HIP, 0]}>
        <group ref={kneeR} position={[0, -KNEE, 0]} />
      </group>
    </group>
  );
});

/** The right wing of a bat, growing from the origin toward +x. */
const BAT_WING = new Shape();
BAT_WING.moveTo(0, 0.15);
BAT_WING.quadraticCurveTo(0.35, 0.25, 0.5, 0.55);
BAT_WING.quadraticCurveTo(0.85, 0.4, 1.05, -0.15);
BAT_WING.quadraticCurveTo(0.85, 0.02, 0.7, -0.2);
BAT_WING.quadraticCurveTo(0.52, 0, 0.36, -0.28);
BAT_WING.quadraticCurveTo(0.2, -0.05, 0, -0.2);

/** Tip of the fishing rod, seen from the avatar (it faces +z). */
export const ROD_TIP: [number, number, number] = [0.42, 2.9, 2.55];
const ROD_HAND = new Vector3(0.45, 1.16, 0.5);
const rodTurn = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(...ROD_TIP).sub(ROD_HAND).normalize());
const rodLength = new Vector3(...ROD_TIP).distanceTo(ROD_HAND);

function Rod() {
  return (
    <group position={ROD_HAND} quaternion={rodTurn}>
      <mesh position={[0, rodLength / 2, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.035, rodLength, 6]} />
        <meshStandardMaterial color="#b07f52" roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.5, 8]} />
        <meshStandardMaterial color="#2a333b" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.3, -0.09]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 0.08, 12]} />
        <meshStandardMaterial color="#d6d9db" metalness={0.6} roughness={0.35} />
      </mesh>
    </group>
  );
}

/** Park golf club, seen from the shoulders: it runs from the hands down to the ball. */
function Club() {
  return (
    <group position={[0, -0.6, 0.42]} rotation={[-0.42, 0, 0]}>
      <mesh position={[0, -0.32, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.018, 0.95, 6]} />
        <meshStandardMaterial color="#2a333b" roughness={0.4} metalness={0.4} />
      </mesh>
      <mesh position={[0.02, -0.8, 0.05]} castShadow>
        <boxGeometry args={[0.16, 0.16, 0.34]} />
        <meshStandardMaterial color="#b5542f" roughness={0.45} />
      </mesh>
    </group>
  );
}

function Hair() {
  return <mesh geometry={hairGeo} material={personMat} castShadow />;
}

function Hat({ hat }: { hat: HatId }) {
  const y = 2.25;
  switch (hat) {
    case "grad":
      return (
        <group position={[0, y, 0]}>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.16, 16]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[0, Math.PI / 4, 0]}>
            <boxGeometry args={[0.75, 0.04, 0.75]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh position={[0.3, 0.0, 0.3]}>
            <cylinderGeometry args={[0.02, 0.02, 0.25, 6]} />
            <meshStandardMaterial color="#facc15" />
          </mesh>
        </group>
      );
    case "santa":
      return (
        <group position={[0, y - 0.05, 0]}>
          <mesh position={[0, 0.25, 0]} rotation={[0.25, 0, 0]}>
            <coneGeometry args={[0.32, 0.6, 16]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
          <mesh position={[0, 0.0, 0]}>
            <torusGeometry args={[0.31, 0.07, 8, 20]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0, 0.53, -0.14]}>
            <sphereGeometry args={[0.08, 10, 10]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
      );
    case "crown":
      return (
        <group position={[0, y + 0.02, 0]}>
          <mesh>
            <cylinderGeometry args={[0.28, 0.28, 0.2, 8, 1, true]} />
            <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.25} side={2} />
          </mesh>
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.27, 0.16, Math.sin(a) * 0.27]}>
                <coneGeometry args={[0.06, 0.14, 4]} />
                <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.25} />
              </mesh>
            );
          })}
        </group>
      );
    case "cap":
      return (
        <group position={[0, y - 0.08, 0]}>
          <mesh>
            <sphereGeometry args={[0.36, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#2563eb" />
          </mesh>
          <mesh position={[0, 0.0, 0.35]}>
            <boxGeometry args={[0.42, 0.04, 0.3]} />
            <meshStandardMaterial color="#1e40af" />
          </mesh>
        </group>
      );
    case "beanie":
      return (
        <group position={[0, y - 0.1, 0]}>
          <mesh>
            <sphereGeometry args={[0.37, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#f97316" />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial color="#fef3c7" />
          </mesh>
        </group>
      );
    case "chef":
      return (
        <group position={[0, y - 0.04, 0]}>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.28, 18]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[Math.cos(i * 1.257) * 0.19, 0.34, Math.sin(i * 1.257) * 0.19]}>
              <sphereGeometry args={[0.2, 12, 10]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
          ))}
        </group>
      );
    case "pirate":
      return (
        <group position={[0, y - 0.02, 0]}>
          <mesh>
            <cylinderGeometry args={[0.52, 0.52, 0.05, 3]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.24, 0.32, 0.26, 16]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh position={[0, 0.15, 0.27]}>
            <sphereGeometry args={[0.07, 10, 8]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        </group>
      );
    case "wizard":
      return (
        <group position={[0, y - 0.05, 0]}>
          <mesh>
            <cylinderGeometry args={[0.55, 0.55, 0.04, 24]} />
            <meshStandardMaterial color="#4c1d95" />
          </mesh>
          <mesh position={[0, 0.45, -0.04]} rotation={[-0.12, 0, 0]}>
            <coneGeometry args={[0.3, 0.9, 20]} />
            <meshStandardMaterial color="#5b21b6" />
          </mesh>
          <mesh position={[0.16, 0.32, 0.2]}>
            <octahedronGeometry args={[0.07]} />
            <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={0.8} />
          </mesh>
        </group>
      );
    case "flower":
      return (
        <group position={[0, y - 0.1, 0]}>
          {Array.from({ length: 9 }).map((_, i) => {
            const a = (i / 9) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.33, 0, Math.sin(a) * 0.33]}>
                <sphereGeometry args={[0.08, 8, 6]} />
                <meshStandardMaterial color={["#f472b6", "#facc15", "#ffffff"][i % 3]} />
              </mesh>
            );
          })}
        </group>
      );
    case "headphones":
      return (
        <group position={[0, y - 0.32, 0]}>
          <mesh rotation={[0, 0, 0]} position={[0, 0.05, 0]}>
            <torusGeometry args={[0.41, 0.04, 8, 24, Math.PI]} />
            <meshStandardMaterial color="#1f2937" />
          </mesh>
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * 0.4, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.14, 0.14, 0.12, 16]} />
              <meshStandardMaterial color="#ef4444" />
            </mesh>
          ))}
        </group>
      );
    case "bunny":
      return (
        <group position={[0, y - 0.02, 0]}>
          {[-1, 1].map((sx) => (
            <group key={sx} position={[sx * 0.15, 0.3, 0]} rotation={[0, 0, -sx * 0.15]}>
              <mesh>
                <capsuleGeometry args={[0.08, 0.4, 4, 10]} />
                <meshStandardMaterial color="#f8fafc" />
              </mesh>
              <mesh position={[0, 0, 0.05]} scale={[0.6, 0.85, 0.5]}>
                <capsuleGeometry args={[0.08, 0.4, 4, 10]} />
                <meshStandardMaterial color="#fbcfe8" />
              </mesh>
            </group>
          ))}
        </group>
      );
    case "cowboy":
      return (
        <group position={[0, y - 0.02, 0]}>
          <mesh scale={[1, 1, 0.85]}>
            <cylinderGeometry args={[0.6, 0.6, 0.04, 24]} />
            <meshStandardMaterial color="#92400e" />
          </mesh>
          <mesh position={[0, 0.17, 0]}>
            <cylinderGeometry args={[0.26, 0.31, 0.32, 16]} />
            <meshStandardMaterial color="#a16207" />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.315, 0.315, 0.06, 16]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
        </group>
      );
    case "blossom":
      return (
        <>
          <Hair />
          <group position={[0.27, y + 0.01, 0.17]} rotation={[0.3, 0.7, -0.5]}>
            <Blossom r={0.13} />
            <group position={[-0.17, 0.1, -0.05]}>
              <Blossom r={0.085} color="#fff1f6" />
            </group>
          </group>
        </>
      );
    case "pumpkin":
      return (
        <group position={[0, y + 0.02, 0]}>
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.17, 0.1, Math.sin(a) * 0.17]} scale={[1, 1.05, 1]}>
                <sphereGeometry args={[0.235, 12, 10]} />
                <meshStandardMaterial color={i % 2 ? "#ea7a1c" : "#f08c2e"} roughness={0.6} />
              </mesh>
            );
          })}
          <mesh position={[0.02, 0.38, 0]} rotation={[0, 0, -0.25]}>
            <cylinderGeometry args={[0.04, 0.07, 0.2, 6]} />
            <meshStandardMaterial color="#4f7a34" />
          </mesh>
          <mesh position={[0.13, 0.35, 0.03]} rotation={[0.5, 0, 0.3]} scale={[1, 0.25, 0.65]}>
            <sphereGeometry args={[0.13, 10, 8]} />
            <meshStandardMaterial color="#6b9a45" />
          </mesh>
        </group>
      );
    case "antlers":
      return (
        <>
          <Hair />
          <mesh position={[0, 1.99, -0.03]}>
            <torusGeometry args={[0.41, 0.03, 8, 24, Math.PI]} />
            <meshStandardMaterial color="#b3262e" />
          </mesh>
          {[-1, 1].map((sx) => (
            <group key={sx} position={[sx * 0.2, y + 0.1, -0.03]} rotation={[0, 0, -sx * 0.35]}>
              <mesh position={[0, 0.2, 0]}>
                <capsuleGeometry args={[0.04, 0.42, 4, 8]} />
                <meshStandardMaterial color="#8a5a35" />
              </mesh>
              <mesh position={[sx * 0.1, 0.22, 0]} rotation={[0, 0, -sx * 0.9]}>
                <capsuleGeometry args={[0.032, 0.18, 4, 8]} />
                <meshStandardMaterial color="#8a5a35" />
              </mesh>
              <mesh position={[-sx * 0.07, 0.34, 0]} rotation={[0, 0, sx * 0.8]}>
                <capsuleGeometry args={[0.028, 0.13, 4, 8]} />
                <meshStandardMaterial color="#8a5a35" />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 1.9, 0.4]}>
            <sphereGeometry args={[0.075, 12, 10]} />
            <meshStandardMaterial color="#e0322f" emissive="#c81e1e" emissiveIntensity={0.5} />
          </mesh>
        </>
      );
    case "snowman":
      return (
        <group position={[0, y + 0.02, 0]}>
          <mesh position={[0, 0.17, 0]}>
            <sphereGeometry args={[0.32, 16, 12]} />
            <meshStandardMaterial color="#f8fbff" roughness={0.85} />
          </mesh>
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * 0.1, 0.24, 0.29]}>
              <sphereGeometry args={[0.032, 8, 6]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          ))}
          <mesh position={[0, 0.17, 0.38]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.045, 0.2, 8]} />
            <meshStandardMaterial color="#f08c2e" />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.27, 0.27, 0.035, 18]} />
            <meshStandardMaterial color="#27313a" />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <cylinderGeometry args={[0.17, 0.17, 0.24, 18]} />
            <meshStandardMaterial color="#27313a" />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.176, 0.176, 0.06, 18]} />
            <meshStandardMaterial color="#c23b3b" />
          </mesh>
        </group>
      );
    default:
      return null;
  }
}

/** Five petals round a yellow heart, facing +z. */
function Blossom({ r, color = "#f9a8c5" }: { r: number; color?: string }) {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => {
        const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
        return (
          <mesh key={i} position={[Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, 0]} rotation={[0, 0, a]} scale={[1, 0.8, 0.35]}>
            <sphereGeometry args={[r * 0.62, 10, 8]} />
            <meshStandardMaterial color={color} />
          </mesh>
        );
      })}
      <mesh position={[0, 0, r * 0.18]}>
        <sphereGeometry args={[r * 0.3, 8, 6]} />
        <meshStandardMaterial color="#f6c445" />
      </mesh>
    </>
  );
}

function Outfit({ kind }: { kind?: string }) {
  switch (kind) {
    case "tie":
      return (
        <group position={[0, 0, 0.4]}>
          <mesh position={[0, 1.55, 0.02]}>
            <boxGeometry args={[0.12, 0.1, 0.05]} />
            <meshStandardMaterial color="#b91c1c" />
          </mesh>
          <mesh position={[0, 1.27, 0.03]} rotation={[0.15, 0, 0]}>
            <boxGeometry args={[0.13, 0.48, 0.03]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
        </group>
      );
    case "bowtie":
      return (
        <group position={[0, 1.57, 0.4]}>
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * 0.1, 0, 0]} rotation={[0, 0, sx * Math.PI / 2]}>
              <coneGeometry args={[0.08, 0.18, 4]} />
              <meshStandardMaterial color="#111827" />
            </mesh>
          ))}
          <mesh>
            <sphereGeometry args={[0.04, 8, 6]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
        </group>
      );
    case "scarf":
      return (
        <group>
          <mesh position={[0, 1.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.33, 0.09, 8, 20]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
          <mesh position={[0.18, 1.38, 0.36]} rotation={[0.2, 0, 0.1]}>
            <boxGeometry args={[0.16, 0.4, 0.06]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
        </group>
      );
    case "snowscarf":
      return (
        <group>
          <mesh position={[0, 1.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.34, 0.1, 8, 20]} />
            <meshStandardMaterial color="#3f7fb5" roughness={0.9} />
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[-0.18, 1.5 - i * 0.12, 0.42 + i * 0.012]} rotation={[0.1, 0, -0.08]}>
              <boxGeometry args={[0.18, 0.121, 0.06]} />
              <meshStandardMaterial color={i % 2 ? "#f4f8fc" : "#3f7fb5"} roughness={0.9} />
            </mesh>
          ))}
          <group position={[0.14, 1.62, 0.44]}>
            {[0, 1, 2].map((i) => (
              <mesh key={i} rotation={[0, 0, (i * Math.PI) / 3]}>
                <boxGeometry args={[0.19, 0.03, 0.03]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
            ))}
          </group>
        </group>
      );
    case "lei":
      return (
        <group position={[0, 1.55, 0.04]} rotation={[0.35, 0, 0]}>
          {Array.from({ length: 14 }).map((_, i) => {
            const a = (i / 14) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.38, 0, Math.sin(a) * 0.38]}>
                <sphereGeometry args={[0.07, 8, 6]} />
                <meshStandardMaterial color={["#f472b6", "#fb923c", "#facc15", "#a78bfa"][i % 4]} />
              </mesh>
            );
          })}
        </group>
      );
    case "belt":
      return (
        <group>
          <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.43, 0.05, 6, 24]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0, 0.92, 0.45]}>
            <boxGeometry args={[0.16, 0.12, 0.04]} />
            <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      );
    case "medal":
      return (
        <group>
          <mesh position={[0, 1.42, 0.3]} rotation={[0.5, 0, 0]}>
            <torusGeometry args={[0.24, 0.03, 6, 20, Math.PI]} />
            <meshStandardMaterial color="#2563eb" />
          </mesh>
          <mesh position={[0, 1.2, 0.44]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.04, 20]} />
            <meshStandardMaterial color="#facc15" metalness={0.9} roughness={0.2} emissive="#a16207" emissiveIntensity={0.2} />
          </mesh>
        </group>
      );
    default:
      return null;
  }
}

function Accessory({ kind, flap, balloon }: { kind?: string; flap: React.RefObject<Group | null>; balloon: React.RefObject<Group | null> }) {
  switch (kind) {
    case "glasses":
    case "sunglasses": {
      const sun = kind === "sunglasses";
      return (
        <group position={[0, 2.0, 0.36]}>
          {[-1, 1].map((sx) => (
            <group key={sx} position={[sx * 0.13, 0, 0]}>
              <mesh>
                <torusGeometry args={[0.085, 0.017, 6, 16]} />
                <meshStandardMaterial color={sun ? "#111827" : "#78350f"} />
              </mesh>
              {sun && (
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.085, 0.085, 0.01, 16]} />
                  <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.1} />
                </mesh>
              )}
            </group>
          ))}
          <mesh>
            <boxGeometry args={[0.1, 0.02, 0.02]} />
            <meshStandardMaterial color={sun ? "#111827" : "#78350f"} />
          </mesh>
        </group>
      );
    }
    case "backpack":
      return (
        <group position={[0, 1.15, -0.45]}>
          <mesh>
            <boxGeometry args={[0.55, 0.62, 0.26]} />
            <meshStandardMaterial color="#f59e0b" />
          </mesh>
          <mesh position={[0, -0.12, -0.15]}>
            <boxGeometry args={[0.4, 0.26, 0.06]} />
            <meshStandardMaterial color="#d97706" />
          </mesh>
        </group>
      );
    case "balloon":
      return (
        <group ref={balloon} position={[0.62, 0.95, 0]}>
          <mesh position={[0, 1.0, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 2, 4]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          <mesh position={[0, 2.25, 0]} scale={[1, 1.15, 1]}>
            <sphereGeometry args={[0.32, 16, 12]} />
            <meshStandardMaterial color="#ef4444" roughness={0.25} />
          </mesh>
        </group>
      );
    case "cape":
      return (
        <mesh position={[0, 1.02, -0.44]} rotation={[0.12, 0, 0]}>
          <boxGeometry args={[0.85, 1.15, 0.04]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
      );
    case "parasol":
      return (
        <group ref={balloon} position={[0.62, 0.95, 0.1]}>
          <mesh position={[0, 0.75, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1.7, 6]} />
            <meshStandardMaterial color="#8a5a35" />
          </mesh>
          <mesh position={[0, 1.65, 0]}>
            <coneGeometry args={[0.85, 0.36, 10, 1, true]} />
            <meshStandardMaterial color="#f9b6cd" side={DoubleSide} flatShading />
          </mesh>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = (i / 5) * Math.PI * 2 + 0.3;
            return (
              <group key={i} position={[Math.cos(a) * 0.5, 1.64, Math.sin(a) * 0.5]} rotation={[0, Math.PI / 2 - a, 0]}>
                <group rotation={[-1.15, 0, 0]}>
                  <Blossom r={0.11} color="#ffffff" />
                </group>
              </group>
            );
          })}
        </group>
      );
    case "candybucket":
      return (
        <group ref={balloon} position={[0.68, 0.98, 0.14]}>
          <mesh position={[0, -0.2, 0]} scale={[1, 0.85, 1]}>
            <sphereGeometry args={[0.24, 16, 12, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.7]} />
            <meshStandardMaterial color="#ee8424" side={DoubleSide} />
          </mesh>
          <mesh position={[0, -0.08, 0]}>
            <torusGeometry args={[0.2, 0.016, 6, 20, Math.PI]} />
            <meshStandardMaterial color="#27313a" />
          </mesh>
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * 0.08, -0.18, 0.225]} rotation={[0, 0, Math.PI / 6]}>
              <circleGeometry args={[0.045, 3]} />
              <meshStandardMaterial color="#27313a" />
            </mesh>
          ))}
          <mesh position={[0, -0.25, 0.232]} rotation={[0, 0, Math.PI]}>
            <circleGeometry args={[0.08, 12, 0, Math.PI]} />
            <meshStandardMaterial color="#27313a" />
          </mesh>
          {["#e2555a", "#f6c445", "#6aa84f", "#8e62c4"].map((c, i) => (
            <mesh key={c} position={[Math.cos(i * 1.6) * 0.1, -0.06, Math.sin(i * 1.6) * 0.1]}>
              <sphereGeometry args={[0.065, 8, 6]} />
              <meshStandardMaterial color={c} />
            </mesh>
          ))}
        </group>
      );
    case "petalwings":
      return (
        <group ref={flap} position={[0, 1.35, -0.38]}>
          {[-1, 1].map((sx) => (
            <group key={sx} rotation={[0, sx * 0.5, 0]}>
              {[
                [0.46, 0.24, 0.5, 0.27, 0.5, "#f9a8c5"],
                [0.38, -0.16, 0.38, 0.21, -0.45, "#fcd0df"],
              ].map(([x, py, a, b, turn, c]) => (
                <mesh key={c} position={[sx * Number(x), Number(py), -0.05]} rotation={[0, 0, sx * Number(turn)]} scale={[Number(a), Number(b), 0.05]}>
                  <sphereGeometry args={[1, 14, 10]} />
                  <meshStandardMaterial color={c as string} emissive="#f472a6" emissiveIntensity={0.15} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      );
    case "batwings":
      return (
        <group ref={flap} position={[0, 1.35, -0.38]}>
          {[-1, 1].map((sx) => (
            <group key={sx} rotation={[0, sx * 0.5, 0]}>
              <mesh scale={[sx, 1, 1]} position={[0, 0.05, -0.05]}>
                <shapeGeometry args={[BAT_WING]} />
                <meshStandardMaterial color="#4a3565" side={DoubleSide} />
              </mesh>
            </group>
          ))}
        </group>
      );
    case "wings":
      return (
        <group ref={flap} position={[0, 1.35, -0.38]}>
          {[-1, 1].map((sx) => (
            <group key={sx} rotation={[0, sx * 0.5, 0]}>
              <mesh position={[sx * 0.45, 0.1, -0.05]} scale={[0.5, 0.32, 0.06]}>
                <sphereGeometry args={[1, 14, 10]} />
                <meshStandardMaterial color="#ffffff" emissive="#e0f2fe" emissiveIntensity={0.3} />
              </mesh>
            </group>
          ))}
        </group>
      );
    default:
      return null;
  }
}
