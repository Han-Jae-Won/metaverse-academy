"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { Vector3, type Group } from "three";
import { useStore, type PanelId } from "@/lib/store";
import { Avatar } from "./Avatar";
import { BUILDINGS, INTERACT_DISTANCE, doorPoint, resolveCollision } from "./layout";

/** Shared between the ground (click-to-move) and the player. */
export const moveTarget: { current: [number, number] | null } = { current: null };

export const NOTICE_BOARD: [number, number] = [3.5, 8];
export const SPAWN: [number, number] = [0, 13];

const WALK = 5.5;
const RUN = 10;
const CAM_OFFSET = new Vector3(0, 13, 15);

function isTyping() {
  const el = document.activeElement;
  return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || (el as HTMLElement).isContentEditable);
}

export function Player() {
  const group = useRef<Group>(null);
  const keys = useRef<Record<string, boolean>>({});
  const speed = useRef(0);
  const pos = useRef<[number, number]>([...SPAWN]);
  const heading = useRef(Math.PI); // facing -z
  const { camera } = useThree();
  const camTarget = useRef(new Vector3());

  const name = useStore((s) => s.name);
  const color = useStore((s) => s.bodyColor);
  const hat = useStore((s) => s.hat);
  const emote = useStore((s) => s.emote);

  useEffect(() => {
    // Test hook: /campus?debug=1 exposes the store and player position for automated checks.
    if (new URLSearchParams(window.location.search).has("debug")) {
      Object.assign(window, { __academy: { store: useStore, pos, teleport: (x: number, z: number) => (pos.current = [x, z]) } });
    }
    const down = (e: KeyboardEvent) => {
      if (isTyping()) return;
      const st = useStore.getState();
      if (st.panel) {
        if (e.key === "Escape") st.setPanel(null);
        return;
      }
      keys.current[e.code] = true;
      if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
      if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        moveTarget.current = null;
      }
      if ((e.code === "KeyE" || e.code === "Enter") && st.nearby) st.setPanel(st.nearby);
      const emotes = { Digit1: "wave", Digit2: "jump", Digit3: "spin", Digit4: "clap" } as const;
      if (e.code in emotes) st.playEmote(emotes[e.code as keyof typeof emotes]);
    };
    const up = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    const blur = () => (keys.current = {});
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const st = useStore.getState();
    const k = keys.current;
    let dx = 0,
      dz = 0;
    if (!st.panel) {
      if (k.KeyW || k.ArrowUp) dz -= 1;
      if (k.KeyS || k.ArrowDown) dz += 1;
      if (k.KeyA || k.ArrowLeft) dx -= 1;
      if (k.KeyD || k.ArrowRight) dx += 1;
      if (dx === 0 && dz === 0 && moveTarget.current) {
        const tx = moveTarget.current[0] - pos.current[0];
        const tz = moveTarget.current[1] - pos.current[1];
        const d = Math.hypot(tx, tz);
        if (d < 0.3) moveTarget.current = null;
        else {
          dx = tx / d;
          dz = tz / d;
        }
      }
    }
    const len = Math.hypot(dx, dz);
    const running = k.ShiftLeft || k.ShiftRight;
    const v = running ? RUN : WALK;
    if (len > 0) {
      dx /= len;
      dz /= len;
      const [nx, nz] = resolveCollision(pos.current[0] + dx * v * dt, pos.current[1] + dz * v * dt);
      pos.current = [nx, nz];
      const target = Math.atan2(dx, dz);
      let diff = target - heading.current;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      heading.current += diff * Math.min(1, dt * 12);
      speed.current += ((running ? 1 : 0.7) - speed.current) * Math.min(1, dt * 10);
    } else {
      speed.current += (0 - speed.current) * Math.min(1, dt * 10);
    }

    if (group.current) {
      group.current.position.set(pos.current[0], 0, pos.current[1]);
      group.current.rotation.y = heading.current;
    }

    // Follow camera
    const p = new Vector3(pos.current[0], 0, pos.current[1]);
    camTarget.current.lerp(p, Math.min(1, dt * 6));
    camera.position.copy(camTarget.current).add(CAM_OFFSET);
    camera.lookAt(camTarget.current.x, 1.5, camTarget.current.z);

    // Which place are we standing next to?
    let near: PanelId = null;
    for (const b of BUILDINGS) {
      const [x, z] = doorPoint(b);
      if (Math.hypot(x - pos.current[0], z - pos.current[1]) < INTERACT_DISTANCE) near = b.id;
    }
    if (!near && Math.hypot(NOTICE_BOARD[0] - pos.current[0], NOTICE_BOARD[1] - pos.current[1]) < 2.6) near = "plaza";
    st.setNearby(near);
  });

  return (
    <group ref={group}>
      <Avatar color={color} hat={hat} emote={emote} speedRef={speed} />
      <Html position={[0, 3.1, 0]} center distanceFactor={14} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
        <div className="whitespace-nowrap rounded-full bg-slate-900/70 px-3 py-1 text-sm font-semibold text-white">
          {name || "학생"}
        </div>
      </Html>
    </group>
  );
}
