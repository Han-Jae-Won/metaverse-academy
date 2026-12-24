"use client";

import { useEffect, useRef, useState } from "react";
import { joystick, moveTarget } from "@/components/scene/Player";
import { useStore } from "@/lib/store";

const R = 46;

/** On-screen stick for touch screens. Push up to walk away from the camera, like the arrow keys. */
export function Joystick() {
  const [touch, setTouch] = useState(false);
  const [knob, setKnob] = useState<[number, number]>([0, 0]);
  const base = useRef<HTMLDivElement>(null);
  const active = useRef<number | null>(null);
  const panel = useStore((s) => s.panel);

  useEffect(() => {
    setTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);
  useEffect(() => {
    if (panel) {
      joystick.x = joystick.y = 0;
      setKnob([0, 0]);
    }
  }, [panel]);

  if (!touch || panel) return null;

  const move = (e: React.PointerEvent) => {
    const r = base.current!.getBoundingClientRect();
    let x = e.clientX - (r.left + r.width / 2);
    let y = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(x, y);
    if (d > R) {
      x = (x / d) * R;
      y = (y / d) * R;
    }
    setKnob([x, y]);
    joystick.x = x / R;
    joystick.y = y / R;
  };
  const end = () => {
    active.current = null;
    joystick.x = joystick.y = 0;
    setKnob([0, 0]);
  };

  return (
    <div
      ref={base}
      className="fixed bottom-6 left-5 sm:bottom-28 z-20 h-28 w-28 touch-none select-none rounded-full border border-white/60 bg-white/25 shadow-lg backdrop-blur"
      onPointerDown={(e) => {
        active.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        moveTarget.current = null;
        move(e);
      }}
      onPointerMove={(e) => active.current === e.pointerId && move(e)}
      onPointerUp={end}
      onPointerCancel={end}
      aria-label="이동 조이스틱"
    >
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-12 w-12 rounded-full bg-white/90 shadow-md"
        style={{ transform: `translate(calc(-50% + ${knob[0]}px), calc(-50% + ${knob[1]}px))` }}
      />
    </div>
  );
}
