"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { Group, PerspectiveCamera } from "three";
import type { TrainKind } from "@/lib/rides";
import { CAR_GAP } from "@/lib/traffic";
import { PLATFORM_HALF, STATION_S, TRACK_R, stepTrain, type Signal, type TrainState } from "@/lib/trainPlay";
import { trainModel } from "./trainModels";
import { glassMat, vehicleMat } from "./vehicleKit";

type Props = { train: RefObject<TrainState>; kind: TrainKind; signal: Signal | null; onRest: () => void };

/** The little track of the train play, with the same trains that run over the sea. */
export default function TrainYard(props: Props) {
  return (
    <Canvas shadows flat dpr={[1, 1.75]} camera={{ fov: 32, position: [0, 17, 30] }}>
      <color attach="background" args={["#cfe6ee"]} />
      <hemisphereLight args={["#ffffff", "#8fae7a", 2]} />
      <directionalLight position={[8, 16, 10]} intensity={2} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-normalBias={0.05} />
      <Frame />
      <Ground signal={props.signal} />
      <Train {...props} />
    </Canvas>
  );
}

/** Keeps the whole circle in view whatever the shape of the window. */
function Frame() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  useEffect(() => {
    const wide = size.width / size.height;
    const d = Math.max(31, 50 / wide);
    camera.position.set(0, d * 0.52, d * 0.86);
    camera.lookAt(0, 0, 1.7);
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

/** Where the track is at `s`: the station (a quarter of the way round) is nearest to the camera. */
const angle = (s: number) => s / TRACK_R;
const onTrack = (s: number, r = TRACK_R): [number, number] => [Math.cos(angle(s)) * -r, Math.sin(angle(s)) * r];

function Train({ train, kind, onRest }: Props) {
  const cars = useRef<Group>(null);
  const model = trainModel(kind);
  const was = useRef(0);
  useFrame((_, dt) => {
    const t = train.current;
    // a slow frame must not make the train jump past the station
    for (let left = Math.min(dt, 0.25); left > 0; left -= 1 / 60) stepTrain(t, Math.min(left, 1 / 60));
    if (was.current > 0 && t.v === 0) onRest();
    was.current = t.v;
    cars.current?.children.forEach((c, i) => {
      const s = t.s - i * CAR_GAP;
      const [x, z] = onTrack(s);
      c.position.set(x, 0.12, z);
      c.rotation.y = Math.atan2(Math.sin(angle(s)), Math.cos(angle(s)));
    });
  });
  return (
    <group ref={cars}>
      {model.cars.map((c, i) => (
        <group key={`${kind}${i}`}>
          <mesh geometry={c.body} material={vehicleMat} castShadow />
          {c.glass && <mesh geometry={c.glass} material={glassMat} />}
        </group>
      ))}
    </group>
  );
}

const SLEEPERS = 60;
const TREES: [number, number, number][] = [
  [-2.6, -1.8, 1.1],
  [0.4, -3.2, 1.4],
  [2.9, -1.2, 1],
  [-12.5, -6, 1.3],
  [12.8, -5, 1.5],
  [-13, 5, 1.1],
  [13.2, 4.5, 1.2],
  [5, -13, 1.4],
  [-6, -13, 1.2],
];

function Ground({ signal }: { signal: Signal | null }) {
  const sleepers = useMemo(() => Array.from({ length: SLEEPERS }, (_, i) => (i / SLEEPERS) * Math.PI * 2), []);
  const [sx, sz] = onTrack(STATION_S, TRACK_R + 2.6);
  const arc = (PLATFORM_HALF * 2) / TRACK_R;
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.02} receiveShadow>
        <circleGeometry args={[40, 48]} />
        <meshStandardMaterial color="#9cc58a" roughness={1} />
      </mesh>
      {/* ballast, sleepers and rails */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <ringGeometry args={[TRACK_R - 1.4, TRACK_R + 1.4, 96]} />
        <meshStandardMaterial color="#b9ad9b" roughness={1} />
      </mesh>
      {/* the yellow box where the engine should stop */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.015}>
        <ringGeometry args={[TRACK_R - 1.4, TRACK_R + 1.4, 24, 1, -Math.PI / 2 - arc / 2, arc]} />
        <meshBasicMaterial color="#f2c230" />
      </mesh>
      {sleepers.map((a) => (
        <mesh key={a} position={[Math.cos(a) * TRACK_R, 0.04, Math.sin(a) * TRACK_R]} rotation-y={-a}>
          <boxGeometry args={[2.1, 0.08, 0.3]} />
          <meshStandardMaterial color="#6f5641" />
        </mesh>
      ))}
      {[-0.72, 0.72].map((o) => (
        <mesh key={o} rotation-x={-Math.PI / 2} position-y={0.12}>
          <torusGeometry args={[TRACK_R + o, 0.06, 6, 96]} />
          <meshStandardMaterial color="#7b8389" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      {/* platform in front of the train, low enough to look over */}
      <group position={[sx, 0, sz]}>
        <mesh position-y={0.22} castShadow receiveShadow>
          <boxGeometry args={[PLATFORM_HALF * 2, 0.44, 1.7]} />
          <meshStandardMaterial color="#e8e0d2" />
        </mesh>
        <mesh position={[0, 0.45, -0.7]}>
          <boxGeometry args={[PLATFORM_HALF * 2, 0.02, 0.14]} />
          <meshStandardMaterial color="#f2c230" />
        </mesh>
        {[-2.6, 2.6].map((x) => (
          <mesh key={x} position={[x, 0.62, 0.35]} castShadow>
            <boxGeometry args={[1.3, 0.12, 0.45]} />
            <meshStandardMaterial color="#8a5a3a" />
          </mesh>
        ))}
      </group>
      {signal && <SignalPost signal={signal} />}
      {TREES.map(([x, z, k], i) => (
        <group key={i} position={[x, 0, z]} scale={k}>
          <mesh position-y={0.5} castShadow>
            <cylinderGeometry args={[0.16, 0.22, 1, 8]} />
            <meshStandardMaterial color="#7a5a3f" />
          </mesh>
          <mesh position-y={1.7} castShadow>
            <icosahedronGeometry args={[1.05, 1]} />
            <meshStandardMaterial color={i % 2 ? "#4f8a4c" : "#6aa35a"} flatShading />
          </mesh>
        </group>
      ))}
    </>
  );
}

function SignalPost({ signal }: { signal: Signal }) {
  const lamp = (on: boolean, color: string) => (on ? color : "#3a4144");
  return (
    <group position={[-4.6, 0, 3.4]}>
      <mesh position-y={1.5} castShadow>
        <cylinderGeometry args={[0.12, 0.16, 3, 10]} />
        <meshStandardMaterial color="#4b5458" />
      </mesh>
      <mesh position-y={3.5} castShadow>
        <boxGeometry args={[1, 1.9, 0.5]} />
        <meshStandardMaterial color="#23292c" />
      </mesh>
      {(
        [
          [3.95, lamp(signal === "red", "#ff4b3e")],
          [3.05, lamp(signal === "green", "#43d17c")],
        ] as const
      ).map(([y, color]) => (
        <mesh key={y} position={[0, y, 0.27]}>
          <circleGeometry args={[0.34, 20]} />
          <meshBasicMaterial color={color} />
        </mesh>
      ))}
    </group>
  );
}
