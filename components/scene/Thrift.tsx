"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Object3D, Vector3, type InstancedMesh, type Mesh, type SkinnedMesh, type Sphere } from "three";
import { useGraphics } from "@/lib/graphics";

// Half of the scene is hidden at any time (landmarks of other islands, things of other halls). three.js still works out
// where every hidden part stands, sixty times a second. Hidden branches wait until they are shown.
const place = Object3D.prototype.updateMatrixWorld;
Object3D.prototype.updateMatrixWorld = function (force) {
  if (this.visible || !this.parent) place.call(this, force);
};

/** Radius over distance below which a thing is a speck of a few pixels in the haze. */
const SPECK = { high: 0.0035, low: 0.005 };
/** Shadows of small things are only drawn this close. */
const SMALL = 0.45;
const SMALL_SHADOW = { high: 26, low: 15 };

type Kept = { mesh: Mesh; mask: number; cast: boolean; r: number; at: Vector3 };
const c = new Vector3();

/** Leaves out what is too small to see from where the camera stands. Uses layers, so it never fights with `visible`. */
export function Thrift() {
  const s = useRef({ next: 0, list: 0, all: new Map<Mesh, Kept>() });
  useFrame(({ scene, camera, clock }) => {
    const t = clock.elapsedTime;
    const me = s.current;
    if (t < me.next) return;
    me.next = t + 0.3;
    if (t > me.list) {
      me.list = t + 2.4;
      const seen = new Set<Mesh>();
      scene.traverseVisible((o) => {
        const mesh = o as Mesh;
        if (!mesh.isMesh || !mesh.frustumCulled) return;
        seen.add(mesh);
        const old = me.all.get(mesh);
        const ball: Sphere | null = (mesh as InstancedMesh | SkinnedMesh).boundingSphere ?? mesh.geometry.boundingSphere;
        if (!ball) return;
        const r = ball.radius * mesh.matrixWorld.getMaxScaleOnAxis();
        if (old) {
          old.r = r;
          old.at = ball.center;
        } else me.all.set(mesh, { mesh, mask: mesh.layers.mask, cast: mesh.castShadow, r, at: ball.center });
      });
      for (const [mesh, k] of me.all)
        if (!seen.has(mesh)) {
          mesh.layers.mask = k.mask;
          mesh.castShadow = k.cast;
          me.all.delete(mesh);
        }
    }
    const { quality } = useGraphics.getState();
    for (const k of me.all.values()) {
      const d = c.copy(k.at).applyMatrix4(k.mesh.matrixWorld).distanceTo(camera.position);
      // models that are still to be built have no size yet
      k.mesh.layers.mask = k.r > 0 && k.r < d * SPECK[quality] ? 0 : k.mask;
      if (k.cast) k.mesh.castShadow = k.r > SMALL || d < SMALL_SHADOW[quality];
    }
  });
  return null;
}
