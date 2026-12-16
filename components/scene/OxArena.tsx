"use client";

import { useEffect, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { OX_O_POS, OX_X_POS, OX_ZONE_RADIUS } from "./layout";
import { getOxSnapshot, OX_REWARD, useOxEvent } from "@/lib/oxEvent";
import { myPos } from "@/lib/multiplayer";
import { useStore } from "@/lib/store";

/**
 * Physical 3D O / X floor zones on the plaza during hourly (:00~:05) or practice OX events.
 * Detects which zone the player's avatar actually stands inside and awards coins on reveal!
 */
export function OxArena() {
  const practiceStartedAt = useOxEvent((s) => s.practiceStartedAt);
  const practiceSeed = useOxEvent((s) => s.practiceSeed);
  const myZone = useOxEvent((s) => s.myZone);
  const [tick, setTick] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setTick(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  const snap = getOxSnapshot(practiceStartedAt, practiceSeed, tick);

  // Stop practice cleanly once all rounds finish
  useEffect(() => {
    if (practiceStartedAt && !snap.active) {
      useOxEvent.getState().stopPractice();
    }
  }, [practiceStartedAt, snap.active]);

  // Judge once when round enters "reveal"
  useEffect(() => {
    if (!snap.active || snap.phase !== "reveal" || !snap.question) return;
    const st = useOxEvent.getState();
    if (st.judgedKeys[snap.roundKey]) return;
    const zone = st.myZone;
    if (!zone) {
      st.markJudged(snap.roundKey, "miss");
      return;
    }
    if (zone === snap.question.answer) {
      st.markJudged(snap.roundKey, "win");
      useStore.getState().recordOxWin(OX_REWARD);
      useStore.getState().playEmote("cheer");
    } else {
      st.markJudged(snap.roundKey, "lose");
      useStore.getState().showToast(`아쉬워요! 정답은 ${snap.question.answer}였어요.`);
    }
  }, [snap.active, snap.phase, snap.roundKey, snap.question]);

  useFrame(() => {
    if (!snap.active) {
      if (useOxEvent.getState().myZone !== null) useOxEvent.getState().setMyZone(null);
      return;
    }
    const dO = Math.hypot(myPos.x - OX_O_POS[0], myPos.z - OX_O_POS[1]);
    const dX = Math.hypot(myPos.x - OX_X_POS[0], myPos.z - OX_X_POS[1]);
    const next: "O" | "X" | null = dO <= OX_ZONE_RADIUS ? "O" : dX <= OX_ZONE_RADIUS ? "X" : null;
    useOxEvent.getState().setMyZone(next);
  });

  if (!snap.active) return null;

  const winO = snap.phase === "reveal" && snap.question?.answer === "O";
  const winX = snap.phase === "reveal" && snap.question?.answer === "X";

  return (
    <group>
      {/* O Zone (left / sky blue) */}
      <group position={[OX_O_POS[0], 0.04, OX_O_POS[1]]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <circleGeometry args={[OX_ZONE_RADIUS, 36]} />
          <meshStandardMaterial
            color={winO ? "#22c55e" : "#38bdf8"}
            emissive={winO ? "#22c55e" : myZone === "O" ? "#0284c7" : "#0ea5e9"}
            emissiveIntensity={winO ? 1.4 : myZone === "O" ? 0.9 : 0.35}
            transparent
            opacity={0.72}
          />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <ringGeometry args={[OX_ZONE_RADIUS - 0.16, OX_ZONE_RADIUS, 36]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <Html position={[0, 1.3, 0]} center distanceFactor={18} zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <div className="rounded-full bg-sky-600/90 px-4 py-1 text-2xl font-black text-white shadow-lg">
            ⭕ O {myZone === "O" ? "✓" : ""}
          </div>
        </Html>
      </group>

      {/* X Zone (right / rose red) */}
      <group position={[OX_X_POS[0], 0.04, OX_X_POS[1]]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <circleGeometry args={[OX_ZONE_RADIUS, 36]} />
          <meshStandardMaterial
            color={winX ? "#22c55e" : "#fb7185"}
            emissive={winX ? "#22c55e" : myZone === "X" ? "#e11d48" : "#f43f5e"}
            emissiveIntensity={winX ? 1.4 : myZone === "X" ? 0.9 : 0.35}
            transparent
            opacity={0.72}
          />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <ringGeometry args={[OX_ZONE_RADIUS - 0.16, OX_ZONE_RADIUS, 36]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <Html position={[0, 1.3, 0]} center distanceFactor={18} zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <div className="rounded-full bg-rose-600/90 px-4 py-1 text-2xl font-black text-white shadow-lg">
            ❌ X {myZone === "X" ? "✓" : ""}
          </div>
        </Html>
      </group>
    </group>
  );
}
