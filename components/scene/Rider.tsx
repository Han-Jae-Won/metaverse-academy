"use client";

import { useEffect, useRef } from "react";
import { Quaternion, Vector3, type BufferGeometry, type Camera, type Group } from "three";
import { useDrive } from "@/lib/drive";
import type { HatId, Look } from "@/lib/shop";
import { Avatar } from "./Avatar";
import { glassMat, type V3 } from "./vehicleKit";

export type Who = { color: string; hat: HatId; look: Look };

/** Where the passenger's eyes are, while there is a vehicle to look out of. */
const eye: { current: Group | null } = { current: null };
const back = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI);

/** A pair of eyes in a vehicle, looking along its +z. `turn` is to the right, `tilt` up. */
export function Eye({ at, turn = 0, tilt = 0 }: { at: V3; turn?: number; tilt?: number }) {
  const g = useRef<Group>(null);
  useEffect(() => {
    const me = g.current;
    eye.current = me;
    return () => {
      if (eye.current === me) eye.current = null;
    };
  }, []);
  return <group ref={g} position={at} rotation={[-tilt, -turn, 0, "YXZ"]} />;
}

/** Look out of the vehicle instead of at it. Returns false when that is not possible. */
export function lookOut(camera: Camera) {
  if (!useDrive.getState().inside || !eye.current) return false;
  eye.current.updateWorldMatrix(true, false);
  camera.position.setFromMatrixPosition(eye.current.matrixWorld);
  camera.quaternion.setFromRotationMatrix(eye.current.matrixWorld).multiply(back);
  return true;
}

/** Tinted windows. Gone while you sit behind them, so they do not darken the view. */
export function WindowGlass({ geo }: { geo: BufferGeometry }) {
  const inside = useDrive((s) => s.inside);
  return <mesh geometry={geo} material={glassMat} visible={!inside} raycast={() => null} />;
}

type Props = Who & {
  at: V3;
  scale?: number;
  sits?: boolean;
  /** The eyes, when a better view than from the head is wanted. */
  eye?: V3;
  tilt?: number;
};
/** You, in your seat or on deck. Out of sight while you look through your own eyes. */
export function Rider({ at, scale = 0.6, sits = true, eye, tilt = -0.05, ...who }: Props) {
  const inside = useDrive((s) => s.inside);
  return (
    <>
      <group position={at} scale={scale} visible={!inside}>
        <Avatar {...who} emote={sits ? "sit" : null} idle={sits ? undefined : "player"} />
      </group>
      <Eye at={eye ?? [at[0], at[1] + (sits ? 1.36 : 2) * scale + 0.04, at[2] + 0.16]} tilt={tilt} />
    </>
  );
}
