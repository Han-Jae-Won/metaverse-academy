"use client";

import { useEffect, useRef, useState } from "react";
import { joystick, moveTarget } from "@/components/scene/Player";
import { useStore } from "@/lib/store";

const R = 46;
/** Pulling this far from the centre makes you run. */
const RUN_AT = R * 1.35;
const HALF = 56; // half of the drawn ring
const HOME: [number, number] = [76, 80]; // ring centre inside the touch area, at rest
const RAN_KEY = "metaverse-academy-ran";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/**
 * On-screen stick for touch screens. Push up to walk away from the camera, like the arrow keys.
 * The ring comes to wherever the thumb lands in the corner, and pulling past its rim runs.
 */
export function Joystick() {
  const [touch, setTouch] = useState(false);
  const [centre, setCentre] = useState(HOME);
  const [knob, setKnob] = useState<[number, number]>([0, 0]);
  const [held, setHeld] = useState(false);
  const [run, setRun] = useState(false);
  const [knowsRun, setKnowsRun] = useState(true);
  const area = useRef<HTMLDivElement>(null);
  const origin = useRef(HOME);
  const active = useRef<number | null>(null);
  const panel = useStore((s) => s.panel);

  const end = () => {
    active.current = null;
    origin.current = HOME;
    joystick.x = joystick.y = 0;
    joystick.run = false;
    setKnob([0, 0]);
    setCentre(HOME);
    setHeld(false);
    setRun(false);
  };

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    setTouch(coarse);
    joystick.touch = coarse;
    try {
      setKnowsRun(!!window.localStorage.getItem(RAN_KEY));
    } catch {}
    return () => {
      joystick.x = joystick.y = 0;
      joystick.run = joystick.touch = false;
    };
  }, []);
  useEffect(() => {
    if (panel) end();
  }, [panel]);

  if (!touch || panel) return null;

  const move = (e: React.PointerEvent) => {
    const r = area.current!.getBoundingClientRect();
    let x = e.clientX - r.left - origin.current[0];
    let y = e.clientY - r.top - origin.current[1];
    const d = Math.hypot(x, y);
    const fast = d > RUN_AT;
    if (d > R) {
      x = (x / d) * R;
      y = (y / d) * R;
    }
    setKnob([x, y]);
    joystick.x = x / R;
    joystick.y = y / R;
    joystick.run = fast;
    setRun(fast);
    if (fast && !knowsRun) {
      setKnowsRun(true);
      try {
        window.localStorage.setItem(RAN_KEY, "1");
      } catch {}
    }
  };

  return (
    <div
      ref={area}
      className="fixed bottom-0 left-0 z-20 h-36 w-44 touch-none select-none"
      onPointerDown={(e) => {
        if (active.current !== null) return;
        active.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        moveTarget.current = null;
        const r = e.currentTarget.getBoundingClientRect();
        const c: [number, number] = [clamp(e.clientX - r.left, HALF, r.width - HALF), clamp(e.clientY - r.top, HALF, r.height - HALF)];
        origin.current = c;
        setCentre(c);
        setHeld(true);
        move(e);
      }}
      onPointerMove={(e) => active.current === e.pointerId && move(e)}
      onPointerUp={(e) => active.current === e.pointerId && end()}
      onPointerCancel={(e) => active.current === e.pointerId && end()}
      onContextMenu={(e) => e.preventDefault()}
      aria-label="이동 조이스틱"
    >
      <div
        className={`pointer-events-none absolute h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border shadow-lg backdrop-blur ${run ? "border-accent bg-accent/35" : "border-white/60 bg-white/25"}`}
        style={{ left: centre[0], top: centre[1] }}
      >
        {held && !knowsRun && (
          <span className="glass-dark absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold">더 밀면 달려요</span>
        )}
        <div
          className="absolute left-1/2 top-1/2 h-12 w-12 rounded-full bg-white/90 shadow-md"
          style={{ transform: `translate(calc(-50% + ${knob[0]}px), calc(-50% + ${knob[1]}px))` }}
        />
      </div>
    </div>
  );
}
