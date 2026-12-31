"use client";

import { startTransition, useEffect, useRef, useState, type ReactNode } from "react";
import { useThree } from "@react-three/fiber";
import { HalfFloatType, PointLight, Scene, WebGLRenderTarget, type Camera, type Group, type Light, type Object3D, type WebGLRenderer } from "three";
import { isWebGPUActive, useGraphics } from "@/lib/graphics";

/**
 * The first time a material is seen, the graphics card has to build its program, which can freeze the picture for
 * a second or more on Windows and on phones. These build them ahead, without holding up the frame.
 */
let through: WebGLRenderTarget | null = null;

function build(gl: WebGLRenderer, what: Object3D, camera: Camera, target: Scene): Promise<unknown> {
  // a program depends on where it draws to: high quality goes through the effects, light mode straight to the screen
  const before = gl.getRenderTarget();
  if (useGraphics.getState().quality === "high") gl.setRenderTarget((through ??= new WebGLRenderTarget(4, 4, { type: HalfFloatType })));
  try {
    return Promise.race([gl.compileAsync(what, camera, target), new Promise((r) => setTimeout(r, 6000))]);
  } catch {
    return Promise.resolve();
  } finally {
    gl.setRenderTarget(before);
  }
}

/** Build everything in the scene again for `count` point lights. */
export function warmFor(gl: WebGLRenderer, scene: Scene, camera: Camera, count: number): Promise<unknown> {
  if (isWebGPUActive()) return Promise.resolve();
  const as = new Scene();
  as.fog = scene.fog;
  as.environment = scene.environment;
  as.environmentIntensity = scene.environmentIntensity;
  // borrowed, not moved: the lights stay where they are in the real scene
  scene.traverseVisible((o) => {
    if ((o as Light).isLight && !(o as PointLight).isPointLight) as.children.push(o);
  });
  for (let i = 0; i < count; i++) as.children.push(new PointLight());
  return build(gl, scene, camera, as);
}

/** Keeps its children out of sight until the graphics card is ready to draw them. */
export function Ready({ children }: { children: ReactNode }) {
  const { gl, scene, camera } = useThree();
  const g = useRef<Group>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    let live = true;
    if (!g.current || isWebGPUActive()) return void setOn(true);
    void build(gl, g.current, camera, scene).then(() => live && setOn(true));
    return () => void (live = false);
  }, [gl, scene, camera]);
  return (
    <group ref={g} visible={on}>
      {children}
    </group>
  );
}

/**
 * Mounts or removes its children a slice at a time between frames, then shows them once the graphics card is ready.
 * For whole islands: making one takes a good part of a second on a phone.
 */
export function InSlices({ on, children }: { on: boolean; children: ReactNode }) {
  const [there, setThere] = useState(false);
  useEffect(() => startTransition(() => setThere(on)), [on]);
  return there ? <Ready>{children}</Ready> : null;
}
