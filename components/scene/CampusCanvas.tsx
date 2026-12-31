"use client";

import { lazy, Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, type GLProps } from "@react-three/fiber";
import { Environment, Sky, Stars } from "@react-three/drei";
import { ACESFilmicToneMapping, Color, PCFSoftShadowMap, Vector3, WebGLRenderer, type DirectionalLight, type Group } from "three";
import type { Hall } from "@/lib/halls";
import { LEVELS, useGraphics } from "@/lib/graphics";
import { newPace, rateOf, stepPace, WINDOW } from "@/lib/pace";
import { paletteFor, useTimeOfDay } from "@/lib/timeOfDay";
import { SkyDome } from "./SkyDome";
import { Wind } from "./Grass";
import { Thrift } from "./Thrift";
import { Ready } from "./warmUp";
import { World } from "./World";
import { Player } from "./Player";
import { RemotePlayers } from "./RemotePlayers";
import { PhotoBooth } from "./PhotoBooth";

const Effects = lazy(() => import("./Effects"));

export default function CampusCanvas({ hall }: { hall: Hall }) {
  const t = hall.theme;
  const quality = useGraphics((s) => s.quality);
  const level = useGraphics((s) => s.level);
  const engine = useGraphics((s) => s.engine);
  const webgpuSupported = useGraphics((s) => s.webgpuSupported);
  const probeGpu = useGraphics((s) => s.probeGpu);
  const timeMode = useTimeOfDay((s) => s.mode);
  const high = quality === "high";
  const wantWebGPU = engine === "webgpu" && webgpuSupported;

  useEffect(() => {
    void probeGpu();
  }, [probeGpu]);

  const palette = useMemo(() => paletteFor(timeMode), [timeMode]);
  const skyColor = useMemo(() => {
    const c = new Color(t.sky);
    if (palette.skyMix > 0) c.lerp(new Color(palette.skyTint), palette.skyMix);
    return `#${c.getHexString()}`;
  }, [t.sky, palette.skyMix, palette.skyTint]);

  const sunPos: [number, number, number] =
    timeMode === "auto" && palette.phase === "day" ? t.sun : palette.sunPos;

  // Dynamic WebGPU / WebGL2 renderer factory (WebGPURenderer is code-split and only loaded if enabled)
  const glProp = useMemo<GLProps>(() => {
    if (!wantWebGPU) {
      return {
        antialias: !high,
        toneMapping: ACESFilmicToneMapping,
        toneMappingExposure: palette.exposure,
        powerPreference: "high-performance" as const,
      };
    }
    return (async (defaultProps: { canvas: HTMLCanvasElement | OffscreenCanvas }) => {
      try {
        const { WebGPURenderer } = await import("three/webgpu");
        const renderer = new WebGPURenderer({
          canvas: defaultProps.canvas as unknown as HTMLCanvasElement,
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer.toneMapping = ACESFilmicToneMapping;
        renderer.toneMappingExposure = palette.exposure;
        renderer.shadowMap.enabled = true;
        await renderer.init();
        useGraphics.getState().setActiveBackend("webgpu");
        return renderer;
      } catch {
        useGraphics.getState().setActiveBackend("webgl2");
        useGraphics.getState().setEngine("webgl2");
        const fallback = new WebGLRenderer({
          canvas: defaultProps.canvas as unknown as HTMLCanvasElement,
          antialias: !high,
          powerPreference: "high-performance",
        });
        fallback.toneMapping = ACESFilmicToneMapping;
        fallback.toneMappingExposure = palette.exposure;
        return fallback;
      }
    }) as unknown as GLProps;
  }, [wantWebGPU, high, palette.exposure]);

  useEffect(() => {
    if (!wantWebGPU) useGraphics.getState().setActiveBackend("webgl2");
  }, [wantWebGPU]);

  return (
    <Canvas
      key={wantWebGPU ? "webgpu" : "webgl2"}
      shadows={{ type: PCFSoftShadowMap }}
      dpr={Math.min(typeof window === "undefined" ? 1 : window.devicePixelRatio, high ? 1.5 : 1.25) * LEVELS[quality][level].scale}
      gl={glProp}
      camera={{ fov: 50, near: 0.1, far: 300, position: [0, 9, 25] }}
    >
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 22, 200]} />
      <SkyDome horizon={skyColor} zenith={palette.zenith} sun={sunPos} sunColor={palette.sunColor} night={palette.phase === "night"} />
      {palette.stars && <NightStars count={high ? 1800 : 700} />}
      {/* Image-based light adapted to time-of-day */}
      {!wantWebGPU && (
        <Environment frames={1} resolution={128} environmentIntensity={palette.phase === "night" ? 0.16 : 0.3}>
          {palette.phase !== "night" ? (
            <Sky sunPosition={sunPos} turbidity={palette.turbidity} rayleigh={palette.rayleigh} />
          ) : (
            <color attach="background" args={["#0f172a"]} />
          )}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
            <planeGeometry args={[400, 400]} />
            <meshBasicMaterial color={palette.phase === "night" ? "#1e293b" : "#56703a"} />
          </mesh>
        </Environment>
      )}
      <hemisphereLight args={[palette.hemiSky, palette.hemiGround, wantWebGPU ? palette.hemiIntensity * 1.45 : palette.hemiIntensity]} />
      <Sun sun={sunPos} color={palette.sunColor} intensity={palette.sunIntensity} high={high} />
      <Wind />
      <Ready>
        <World hall={hall} lampsOn={palette.lampsOn} />
      </Ready>
      <Player />
      <RemotePlayers />
      <PhotoBooth />
      <PerfProbe />
      <Thrift />
      {high && !wantWebGPU && (
        <Suspense fallback={null}>
          <Effects shade={LEVELS.high[level]?.shade ?? false} />
        </Suspense>
      )}
      <Pacer key={quality} />
    </Canvas>
  );
}

/** Stars travel with the camera, like the sky dome. */
function NightStars({ count }: { count: number }) {
  const g = useRef<Group>(null);
  useFrame(({ camera }) => g.current?.position.set(camera.position.x, 0, camera.position.z));
  return (
    <group ref={g}>
      <Stars radius={160} depth={50} count={count} factor={3.2} saturation={0.2} fade speed={0.4} />
    </group>
  );
}

/** Watches how smoothly the picture moves and makes it lighter, or fuller again, to suit the device. */
function Pacer() {
  const s = useRef({ pace: newPace(useGraphics.getState().level), gaps: [] as number[], last: 0, wait: 0, spot: [0, 0] });
  useFrame(({ camera }) => {
    const c = s.current;
    const now = performance.now();
    const gap = now - c.last;
    c.last = now;
    const { x, z } = camera.position;
    const jump = Math.hypot(x - c.spot[0], z - c.spot[1]) > 25;
    c.spot = [x, z];
    // coming in, landing on another island or back from another tab: things are still loading
    if (gap > 1000 || jump) {
      c.wait = now + 5000;
      c.gaps = [];
    }
    if (now < c.wait) return;
    c.gaps.push(gap);
    if (c.gaps.reduce((a, b) => a + b, 0) < WINDOW * 1000) return;
    const { quality, level, setLevel } = useGraphics.getState();
    const last = LEVELS[quality].length - 1;
    c.pace = stepPace(c.pace, rateOf(c.gaps), quality === "high" ? 48 : 40, quality === "high" ? last + 1 : last);
    c.gaps = [];
    if (c.pace.level !== level) {
      setLevel(c.pace.level);
      c.wait = now + 1500;
    }
  });
  return null;
}

/** Collects FPS & draw call telemetry once per second when the performance badge is enabled. */
function PerfProbe() {
  const { gl } = useThree();
  const acc = useRef({ frames: 0, last: 0 });
  useFrame(({ clock }) => {
    if (!useGraphics.getState().showPerf) return;
    acc.current.frames++;
    const now = clock.elapsedTime;
    if (now - acc.current.last >= 1) {
      const fps = Math.round(acc.current.frames / Math.max(0.1, now - acc.current.last));
      const calls = gl.info?.render?.calls ?? 0;
      useGraphics.getState().setTelemetry(fps, calls);
      acc.current.frames = 0;
      acc.current.last = now;
    }
  });
  return null;
}

/** Warm sun/moon from the sky's direction; its shadow box follows what the camera looks at. */
function Sun({ sun, color, intensity, high }: { sun: [number, number, number]; color: string; intensity: number; high: boolean }) {
  const light = useRef<DirectionalLight>(null);
  const { camera, scene } = useThree();
  const dir = useRef(new Vector3(...sun).normalize());
  const fwd = useRef(new Vector3());
  const focus = useRef(new Vector3());
  const frame = useRef(0);
  useEffect(() => {
    dir.current.set(...sun).normalize();
  }, [sun]);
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
    // the whole scene is drawn again for the shadows, so do that every other frame
    l.shadow.autoUpdate = false;
    if (frame.current++ % 2 === 0) l.shadow.needsUpdate = true;
  });
  const size = high ? 42 : 34;
  return (
    <directionalLight
      ref={light}
      color={color}
      intensity={intensity}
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
