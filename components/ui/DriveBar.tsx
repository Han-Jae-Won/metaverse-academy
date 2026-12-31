"use client";

import { useEffect, useRef } from "react";
import { Eye, Megaphone } from "lucide-react";
import { getOut } from "@/components/scene/MyCar";
import { useTrip } from "@/components/scene/Trip";
import { myCar, myKind, useDrive } from "@/lib/drive";
import { honk } from "@/lib/horn";
import { riding } from "@/lib/rides";
import { useStore } from "@/lib/store";

/** What can hoot now: your own car, or the vehicle of the trip. Aircraft have no horn. */
function hooter() {
  if (useDrive.getState().driving) return myKind();
  const mode = useTrip.getState().active?.mode;
  return mode === "car" || mode === "train" || mode === "ship" ? riding[mode] : null;
}
const toggleView = () => useDrive.setState((s) => ({ inside: !s.inside }));

const round = "flex h-10 min-w-10 items-center justify-center gap-1 rounded-full px-2.5 text-[13px] hover:bg-white/30 pointer-coarse:h-11 pointer-coarse:min-w-11";

/** Horn and view buttons, for driving and for trips. */
export function RideButtons({ horn }: { horn: boolean }) {
  const inside = useDrive((s) => s.inside);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) || useStore.getState().panel) return;
      const kind = hooter();
      if (e.code === "KeyH" && kind) honk(kind);
      if (e.code === "KeyV") toggleView();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <button onClick={toggleView} aria-pressed={inside} aria-label={inside ? "밖에서 보기" : "자리에 앉아서 보기"} title="시점 바꾸기 (V)" className={`${round} ${inside ? "bg-amber-300 text-amber-950" : "bg-white/20"}`}>
        <Eye size={18} />
        <span className="max-lg:sr-only">{inside ? "밖에서" : "좌석에서"}</span>
      </button>
      {horn && (
        <button
          onClick={() => {
            const kind = hooter();
            if (kind) honk(kind);
          }}
          aria-label="경적 울리기"
          title="경적 (H)"
          className={`${round} bg-white/20`}
        >
          <Megaphone size={18} />
        </button>
      )}
    </>
  );
}

/** While you drive: speed, view, horn and the way out. */
export function DriveBar() {
  const driving = useDrive((s) => s.driving);
  const panel = useStore((s) => s.panel);
  return driving && !panel ? <Bar /> : null;
}

function Bar() {
  const speed = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const t = setInterval(() => {
      if (speed.current) speed.current.textContent = String(Math.round(Math.abs(myCar.v) * 4));
    }, 100);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="glass-dark fixed left-1/2 top-[7.75rem] z-20 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full py-1.5 pl-4 pr-1.5 text-sm font-semibold sm:top-20 short:top-16">
      <span className="min-w-[4.6rem] tabular-nums">
        <span ref={speed} className="text-lg font-extrabold">
          0
        </span>{" "}
        km/h
      </span>
      <RideButtons horn />
      <button onClick={getOut} className={`${round} bg-white/20 !px-3.5`}>
        내리기
      </button>
    </div>
  );
}
