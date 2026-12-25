"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshStandardMaterial, SphereGeometry, type Group } from "three";
import { useGraphics } from "@/lib/graphics";
import { myPos, peerPositions } from "@/lib/multiplayer";
import { CARS, TRAINS, another, riding, type CarKind, type TrainKind } from "@/lib/rides";
import { CAR_GAP, FIRST_STOP, LOOP, lastStop, movingSolids, roadPoint, stepCars, stepShuttle, type RoadCar, type Shuttle } from "@/lib/traffic";
import { RAIL_LINES, trackY, type RailLine, type Vec2 } from "@/lib/world/map";
import { useZone } from "@/lib/zone";
import { trip, tripPoint } from "./Trip";
import { carModel, glowMat, trainModel, vehicleMat, wheelGeometry } from "./vehicleModels";

/** The rider's head and shoulders, sticking out of the roof. */
function Rider({ at, color }: { at: [number, number, number]; color: string }) {
  return (
    <group position={at}>
      <mesh>
        <sphereGeometry args={[0.35, 14, 10]} />
        <meshStandardMaterial color="#f1d3b3" />
      </mesh>
      <mesh position={[0, -0.4, 0]}>
        <sphereGeometry args={[0.4, 14, 10]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

/** What `pick` returns now, kept up to date from inside the frame loop. */
function useLive<T>(pick: () => T) {
  const [v, set] = useState(pick);
  useFrame(() => {
    const next = pick();
    if (next !== v) set(() => next);
  });
  return v;
}

/** The car being ridden. */
export function RideCar({ color, paint }: { color: string; paint?: string }) {
  const kind = useLive(() => riding.car);
  const wheels = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (trip.current?.mode === "car") wheels.current?.children.forEach((w) => (w.rotation.x = clock.elapsedTime * 12));
  });
  if (!kind) return null;
  const m = carModel(kind, paint);
  return (
    <>
      <mesh geometry={m.body} material={vehicleMat} castShadow />
      <mesh geometry={m.glow} material={glowMat} />
      <group ref={wheels}>
        {m.wheels.map((at, i) => (
          <mesh key={i} position={at} geometry={wheelGeometry(m.wheelR)} material={vehicleMat} castShadow />
        ))}
      </group>
      <Rider at={m.head} color={color} />
    </>
  );
}

const smokeGeo = new SphereGeometry(1, 10, 8);
const smokeMat = new MeshStandardMaterial({ color: "#f3f1ec", roughness: 1, transparent: true, opacity: 0.6, depthWrite: false });
const PUFFS = 6;

/** Puffs that rise from the funnel and fall behind. */
function Smoke({ at }: { at: [number, number, number] }) {
  const g = useRef<Group>(null);
  useFrame(({ clock }) =>
    g.current?.children.forEach((p, i) => {
      const u = (clock.elapsedTime * 0.55 + i / PUFFS) % 1;
      p.position.set(Math.sin(i * 2.4) * 0.3 * u, u * 2.6, -u * u * 4.5);
      p.scale.setScalar(u > 0.85 ? (1 - u) * 5 : 0.16 + u * 0.7);
    }),
  );
  return (
    <group ref={g} position={at}>
      {Array.from({ length: PUFFS }, (_, i) => (
        <mesh key={i} geometry={smokeGeo} material={smokeMat} />
      ))}
    </group>
  );
}

/** Engine and coaches. `poseTrain` puts each of them on the rails. */
function TrainCars({ kind, paint, rider, cars, shadows = true }: { kind: TrainKind; paint?: string; rider?: string; cars: RefObject<Group | null>; shadows?: boolean }) {
  const m = trainModel(kind, paint);
  return (
    <group ref={cars}>
      {m.cars.map((c, i) => (
        <group key={i}>
          <mesh geometry={c.body} material={vehicleMat} castShadow={shadows} raycast={() => null} />
          <mesh geometry={c.glow} material={glowMat} raycast={() => null} />
          {i === 0 && m.funnel && <Smoke at={m.funnel} />}
          {i === 0 && rider && <Rider at={m.head} color={rider} />}
        </group>
      ))}
    </group>
  );
}

/** Every car follows the slope of the track by itself. `s` is where the engine's middle is on the way from one end to the other. */
function poseTrain(cars: Group, from: Vec2, to: Vec2, s: number) {
  const d = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [ux, uz] = [(to[0] - from[0]) / d, (to[1] - from[1]) / d];
  cars.children.forEach((c, i) => {
    const at = s - i * CAR_GAP;
    const back = trackY(at - 1.35, d);
    const front = trackY(at + 1.35, d);
    c.position.set(from[0] + ux * at, (back + front) / 2 + 0.09, from[1] + uz * at);
    c.rotation.order = "YXZ";
    c.rotation.set(-Math.atan2(front - back, 2.7), Math.atan2(ux, uz), 0);
  });
}

/** The train being ridden, in world coordinates. */
export function RideTrain({ color, paint }: { color: string; paint?: string }) {
  const kind = useLive(() => riding.train);
  const cars = useRef<Group>(null);
  useFrame(() => {
    const t = trip.current;
    if (t?.mode !== "train" || !cars.current) return;
    const p = tripPoint(t, Math.min(1, (performance.now() - t.t0) / (t.dur || 1)));
    poseTrain(cars.current, t.from, t.to, Math.hypot(p.x - t.from[0], p.z - t.from[1]));
  });
  return kind && <TrainCars kind={kind} paint={paint} rider={color} cars={cars} />;
}

/** Cars on the promenade are a little smaller than the ones you ride, to fit beside walkers. */
const ROAD_SCALE = 0.8;

/** One car of every kind going round the village. They stop for people. */
export function VillageTraffic({ lampsOn }: { lampsOn: boolean }) {
  const shadows = useGraphics((s) => s.quality) === "high";
  const g = useRef<Group>(null);
  const cars = useMemo<(RoadCar & { kind: CarKind })[]>(
    () => CARS.map(({ id }, i) => ({ kind: id, s: ((i + 0.5) / CARS.length) * LOOP, v: 0, half: carModel(id).half * ROAD_SCALE })),
    [],
  );
  useEffect(() => () => void movingSolids.delete("cars"), []);
  useFrame((_, dt) => {
    const people: Vec2[] = trip.current ? [] : [[myPos.x, myPos.z]];
    for (const p of peerPositions.values()) people.push([p.x, p.z]);
    stepCars(cars, people, Math.min(dt, 0.1));
    const solids: [number, number, number][] = [];
    g.current?.children.forEach((c, i) => {
      const car = cars[i];
      const front = roadPoint(car.s + car.half * 0.6);
      const back = roadPoint(car.s - car.half * 0.6);
      const [dx, dz] = [front.x - back.x, front.z - back.z];
      c.position.set((front.x + back.x) / 2, 0.015, (front.z + back.z) / 2);
      c.rotation.y = Math.atan2(dx, dz);
      for (const k of [-0.3, 0, 0.3]) solids.push([c.position.x + dx * k, c.position.z + dz * k, 0.85]);
    });
    movingSolids.set("cars", solids);
  });
  return (
    <group ref={g}>
      {cars.map((c) => {
        const m = carModel(c.kind);
        return (
          <group key={c.kind} scale={ROAD_SCALE}>
            <mesh geometry={m.parked} material={vehicleMat} castShadow={shadows} raycast={() => null} />
            <mesh geometry={m.glow} material={lampsOn ? glowMat : vehicleMat} raycast={() => null} />
          </group>
        );
      })}
    </group>
  );
}

/** A train that shuttles between two islands, and comes back as another kind when nobody saw it change. */
function LineTrain({ line, index }: { line: RailLine; index: number }) {
  const shadows = useGraphics((s) => s.quality) === "high";
  const root = useRef<Group>(null);
  const cars = useRef<Group>(null);
  const [kind, setKind] = useState<TrainKind>(() => TRAINS[(index * 2 + new Date().getMinutes()) % TRAINS.length].id);
  const run = useRef<Shuttle>({ s: FIRST_STOP, dir: 1, wait: 6 + index * 8 });
  const key = `train-${line.a}-${line.b}`;
  const d = Math.hypot(line.to[0] - line.from[0], line.to[1] - line.from[1]);
  const at = (s: number): Vec2 => [line.from[0] + ((line.to[0] - line.from[0]) * s) / d, line.from[1] + ((line.to[1] - line.from[1]) * s) / d];
  useEffect(() => () => void movingSolids.delete(key), [key]);
  useFrame(({ camera }, dt) => {
    // the rider's own train has the track to itself
    const hidden = trip.current?.mode === "train";
    if (root.current) root.current.visible = !hidden;
    if (hidden || !cars.current) return void movingSolids.delete(key);
    const t = run.current;
    const nose = t.dir > 0 ? t.s + 2 : t.s - 2 * CAR_GAP - 2;
    const held = [1, 2.5, 4, 6, 8].some((k) => {
      // boats pass under the bridge
      if (trackY(nose + k * t.dir, d) > 1.5) return false;
      const [x, z] = at(nose + k * t.dir);
      return Math.hypot(x - myPos.x, z - myPos.z) < 1.7;
    });
    if (stepShuttle(t, d, Math.min(dt, 0.1), held)) {
      const [x, z] = at(t.dir < 0 ? lastStop(d) : FIRST_STOP);
      if (Math.hypot(camera.position.x - x, camera.position.z - z) > 150) setKind((k) => another(TRAINS, k));
    }
    poseTrain(cars.current, line.from, line.to, t.s);
    movingSolids.set(
      key,
      [0, 1, 2].flatMap((i) => [-1.1, 0, 1.1].map((k): [number, number, number] => [...at(t.s - i * CAR_GAP + k), 1])),
    );
  });
  return (
    <group ref={root}>
      <TrainCars kind={kind} cars={cars} shadows={shadows} />
    </group>
  );
}

export function RailTraffic() {
  const near = useZone((s) => s.near);
  return RAIL_LINES.map((l, i) => (near.includes(l.a) || near.includes(l.b)) && <LineTrain key={`${l.a}-${l.b}`} line={l} index={i} />);
}
