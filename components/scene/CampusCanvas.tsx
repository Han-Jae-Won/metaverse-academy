"use client";

import { Canvas } from "@react-three/fiber";
import { Sky } from "@react-three/drei";
import { World } from "./World";
import { Player } from "./Player";
import { RemotePlayers } from "./RemotePlayers";

export default function CampusCanvas() {
  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ fov: 50, near: 0.1, far: 300, position: [0, 9, 25] }}>
      <color attach="background" args={["#bae6fd"]} />
      <fog attach="fog" args={["#bae6fd", 45, 95]} />
      <Sky sunPosition={[40, 30, 20]} turbidity={4} rayleigh={0.6} />
      <hemisphereLight args={["#ffffff", "#86efac", 0.7]} />
      <directionalLight
        position={[25, 35, 15]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
      />
      <World />
      <Player />
      <RemotePlayers />
    </Canvas>
  );
}
