import { useEffect, useMemo } from "react";
import { Group } from "three";
import { isWebGPUActive, useGraphics } from "@/lib/graphics";
import { Rig, unpack, type Creature } from "./creature";

/** Files of public/creatures, fetched once each. A failed one is tried again after a while. */
const files = new Map<string, { got: Creature | null; wait: number }>();
function load(name: string): Creature | null {
  const hit = files.get(name);
  if (hit && (hit.got || performance.now() < hit.wait)) return hit.got;
  const entry = { got: null as Creature | null, wait: Infinity };
  files.set(name, entry);
  fetch(`/creatures/${name}.bin`)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    // shader patches do not reach the WebGPU renderer, so there the markings go into the colours
    .then((buf) => void (entry.got = unpack(buf, isWebGPUActive())))
    .catch(() => void (entry.wait = performance.now() + 8000));
  return null;
}

/** Within this distance the finely sculpted mesh is drawn, beyond it the light one. */
const FINE = { high: 26, low: 13 };

/** One animal in the scene. It appears once its file is here. */
export class Actor {
  readonly group = new Group();
  private rig: Rig | null = null;
  private fine = false;
  constructor(private readonly name: string) {}

  /** The rig, at the detail that suits the distance; null while it is still on its way. */
  at(dist: number): Rig | null {
    const near = FINE[useGraphics.getState().quality];
    // a little slack, so it does not flip back and forth at the edge
    const want = dist < near + (this.fine ? 3 : 0);
    const best = (want && load(this.name)) || load(`${this.name}-far`);
    if (!best) return this.rig;
    if (!this.rig) {
      this.rig = new Rig(best);
      this.group.add(this.rig.mesh);
    } else if (this.rig.mesh.geometry !== best.geo) {
      this.rig.mesh.geometry = best.geo;
      this.rig.mesh.material = best.mat;
    }
    this.fine = want;
    return this.rig;
  }

  dispose() {
    if (!this.rig) return;
    this.group.remove(this.rig.mesh);
    this.rig.dispose();
    this.rig = null;
  }
}

export function useActor(name: string): Actor {
  const actor = useMemo(() => new Actor(name), [name]);
  useEffect(() => () => actor.dispose(), [actor]);
  return actor;
}
