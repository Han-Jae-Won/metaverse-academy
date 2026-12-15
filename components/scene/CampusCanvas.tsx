"use client";

import { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Sky } from "@react-three/drei";
import { EffectComposer, N8AO, Bloom, SMAA, Vignette, HueSaturation } from "@react-three/postprocessing";
import { ACESFilmicToneMapping, PCFSoftShadowMap, Vector3, type DirectionalLight } from "three";
import type { Hall } from "@/lib/halls";
import { useGraphics } from "@/lib/graphics";
import { World } from "./World";
import { Player } from "./Player";
import { RemotePlayers } from "./RemotePlayers";

export default function CampusCanvas({ hall }: { hall: Hall }) {
  const t = hall.theme;
  const quality = useGraphics((s) => s.quality);
  const high = quality === "high";
  return (
    <Canvas
      key={quality}
      shadows={{ type: PCFSoftShadowMap }}
      dpr={high ? [1, 1.75] : [1, 1.25]}
      gl={{ antialias: !high, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 0.92, powerPreference: "high-performance" }}
      camera={{ fov: 50, near: 0.1, far: 300, position: [0, 9, 25] }}
    >
      <color attach="background" args={[t.sky]} />
      <fog attach="fog" args={[t.sky, 70, 170]} />
      <Sky sunPosition={t.sun} turbidity={5} rayleigh={0.9} mieCoefficient={0.004} mieDirectionalG={0.85} />
      {/* Image-based light from the same sky, so surfaces pick up sky blue from above and warm bounce from the side. */}
      <Environment frames={1} resolution={128} environmentIntensity={0.4}>
        <Sky sunPosition={t.sun} turbidity={5} rayleigh={0.9} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
          <planeGeometry args={[400, 400]} />
          <meshBasicMaterial color="#56703a" />
        </mesh>
      </Environment>
      <hemisphereLight args={["#dbeafe", "#4d5b33", 0.3]} />
      <Sun sun={t.sun} high={high} />
      <World hall={hall} />
      <Player />
      <RemotePlayers />
      {high && (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <N8AO aoRadius={2.2} distanceFalloff={1} intensity={2.8} quality="medium" halfRes />
          <Bloom luminanceThreshold={1} intensity={0.25} mipmapBlur />
          <HueSaturation saturation={-0.06} />
          <Vignette offset={0.3} darkness={0.45} />
          <SMAA />
        </EffectComposer>
      )}
    </Canvas>
  );
}

/** Warm sun from the sky's sun direction; its shadow box follows what the camera looks at. */
function Sun({ sun, high }: { sun: [number, number, number]; high: boolean }) {
  const light = useRef<DirectionalLight>(null);
  const { camera, scene } = useThree();
  const dir = useRef(new Vector3(...sun).normalize());
  const fwd = useRef(new Vector3());
  const focus = useRef(new Vector3());
  useFrame(() => {
    const l = light.current;
    if (!l) return;
    if (!l.target.parent) scene.add(l.target);
    camera.getWorldDirection(fwd.current);
    fwd.current.y = 0;
    fwd.current.normalize();
    focus.current.set(camera.position.x, 0, camera.position.z).addScaledVector(fwd.current, 16);
    // snap to texel-ish steps so shadows do not shimmer while walking
    focus.current.x = Math.round(focus.current.x);
    focus.current.z = Math.round(focus.current.z);
    l.target.position.copy(focus.current);
    l.position.copy(focus.current).addScaledVector(dir.current, 60);
    l.target.updateMatrixWorld();
  });
  const size = high ? 42 : 34;
  return (
    <directionalLight
      ref={light}
      color="#fff4e0"
      intensity={2.8}
      castShadow
      shadow-mapSize={high ? [2048, 2048] : [1024, 1024]}
      shadow-bias={-0.0004}
      shadow-normalBias={0.04}
      shadow-radius={high ? 4 : 2}
      shadow-camera-left={-size}
      shadow-camera-right={size}
      shadow-camera-top={size}
      shadow-camera-bottom={-size}
      shadow-camera-near={1}
      shadow-camera-far={140}
    />
  );
}
