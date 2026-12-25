import type { ReactElement } from "react";
import type { Fish } from "@/lib/fish";

const INK = "#16211f";

/** A drawing of the fish, facing right. `hidden` shows only its outline, for the guide. */
export function FishArt({ fish, hidden = false, className = "" }: { fish: Fish; hidden?: boolean; className?: string }) {
  const { shape, mark, whiskers } = fish.look;
  const [color, belly, fin] = hidden ? ["#cbd5d3", "#cbd5d3", "#cbd5d3"] : [fish.look.color, fish.look.belly, fish.look.fin];
  const id = `art-${fish.id}`;
  const eye = (x: number, y: number, r = 3.4) =>
    !hidden && (
      <>
        <circle cx={x} cy={y} r={r} fill="#fff" />
        <circle cx={x + r * 0.25} cy={y} r={r * 0.6} fill={INK} />
      </>
    );
  const art: Record<Fish["look"]["shape"], () => ReactElement> = {
    fish: () => (
      <>
        <path d="M32 36 L10 18 Q15 36 10 54 Z" fill={fin} />
        <path d="M50 18 Q62 4 80 14 L76 24 L52 24 Z" fill={fin} />
        <path d="M56 54 Q58 66 70 64 L72 52 Z" fill={fin} />
        <clipPath id={id}>
          <path d="M26 36 Q44 12 74 14 Q100 17 110 36 Q100 55 74 58 Q44 60 26 36 Z" />
        </clipPath>
        <g clipPath={`url(#${id})`}>
          <rect width="120" height="72" fill={color} />
          <path d="M20 44 Q60 40 112 40 L112 72 L20 72 Z" fill={belly} />
          {!hidden && mark === "spots" && [[48, 28], [58, 22], [66, 31], [76, 24], [54, 37], [84, 32]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.4" fill={INK} opacity=".45" />)}
          {!hidden && mark === "stripe" && <path d="M24 37 Q60 31 94 35" stroke={INK} strokeWidth="4" fill="none" opacity=".35" />}
        </g>
        {!hidden && <path d="M88 24 Q82 36 88 48" stroke={INK} strokeWidth="1.8" fill="none" opacity=".35" />}
        <path d="M74 40 Q66 50 60 46 Q64 38 74 38 Z" fill={fin} />
        {!hidden && <path d="M109 38 Q104 42 99 41" stroke={INK} strokeWidth="1.8" fill="none" opacity=".6" strokeLinecap="round" />}
        {whiskers && <path d="M106 42 Q108 50 103 54 M102 44 Q102 52 97 55" stroke={fin} strokeWidth="2" fill="none" strokeLinecap="round" />}
        {eye(97, 30)}
      </>
    ),
    long: () => (
      <>
        <path d="M34 26 Q58 10 84 24 L80 32 L38 34 Z" fill={fin} />
        <path d="M6 30 Q20 50 40 40 Q62 28 84 28 Q108 26 113 38 Q110 50 88 49 Q66 48 46 56 Q18 64 6 30 Z" fill={color} />
        <path d="M44 52 Q66 42 88 43 Q104 44 111 42 Q106 50 88 49 Q66 48 46 56 Z" fill={belly} />
        {!hidden && mark === "spots" && [[30, 46], [42, 44], [54, 38], [66, 35], [78, 34]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.4" fill={INK} opacity=".4" />)}
        {!hidden && mark === "stripe" && <path d="M28 46 Q56 34 90 33" stroke={belly} strokeWidth="3" strokeDasharray="5 4" fill="none" />}
        {whiskers && <path d="M110 42 Q116 50 112 58 M105 45 Q106 54 100 59 M112 36 Q118 32 118 25" stroke={fin} strokeWidth="2" fill="none" strokeLinecap="round" />}
        {eye(99, 34, 2.8)}
      </>
    ),
    shrimp: () => (
      <>
        <path d="M22 56 L8 48 L12 60 L8 68 Z" fill={fin} />
        <path d="M20 60 Q18 34 44 22 Q72 12 100 26 Q98 38 78 38 Q54 38 46 50 Q38 64 20 60 Z" fill={color} />
        <path d="M50 46 L46 60 M60 40 L58 55 M70 39 L70 53 M80 38 L82 51" stroke={fin} strokeWidth="2.4" strokeLinecap="round" />
        {!hidden && <path d="M30 34 L42 52 M44 24 L52 42 M60 18 L64 38 M76 17 L76 38" stroke={belly} strokeWidth="2.4" />}
        <path d="M98 25 Q114 14 112 4 M98 27 Q116 24 118 14" stroke={fin} strokeWidth="2" fill="none" strokeLinecap="round" />
        {eye(91, 26, 3)}
      </>
    ),
    crayfish: () => (
      <>
        <path d="M22 36 L6 24 L10 36 L6 48 Z" fill={fin} />
        <path d="M46 26 L38 12 M56 25 L52 10 M46 46 L38 60 M56 47 L52 62" stroke={fin} strokeWidth="3" strokeLinecap="round" />
        <path d="M78 28 Q88 14 98 14 M78 44 Q88 58 98 58" stroke={color} strokeWidth="5" fill="none" />
        <path d="M94 16 Q98 2 116 8 L106 13 L116 19 Q102 26 94 16 Z M94 56 Q98 70 116 64 L106 59 L116 53 Q102 46 94 56 Z" fill={color} />
        <path d="M18 36 Q24 25 44 25 L74 24 Q92 28 92 36 Q92 44 74 48 L44 47 Q24 47 18 36 Z" fill={color} />
        {!hidden && <path d="M28 28 V44 M36 26 V46 M44 25 V47 M52 25 V47" stroke={belly} strokeWidth="2.4" />}
        {eye(84, 31, 2.6)}
        {eye(84, 41, 2.6)}
      </>
    ),
    turtle: () => (
      <>
        <path d="M36 50 Q30 64 42 64 L50 52 Z M76 52 Q78 66 88 62 L86 48 Z M22 46 L8 50 L24 52 Z" fill={fin} />
        <path d="M88 40 Q96 24 108 28 Q118 34 110 44 Q100 50 88 50 Z" fill={fin} />
        <path d="M18 50 Q24 14 56 12 Q88 14 94 50 Z" fill={color} />
        <path d="M18 50 H94 Q92 56 84 56 H28 Q20 56 18 50 Z" fill={belly} />
        {!hidden && <path d="M56 13 V50 M36 20 L42 50 M76 20 L70 50 M25 34 H88" stroke={belly} strokeWidth="2.4" opacity=".7" />}
        {eye(106, 34, 2.6)}
      </>
    ),
    boot: () => (
      <>
        <path d="M42 8 H70 V38 Q92 40 96 58 H42 Z" fill={color} />
        <path d="M40 58 H98 V65 H40 Z" fill={fin} />
        <path d="M40 6 H72 V15 H40 Z" fill={belly} />
        <path d="M58 24 L72 26 M58 32 L74 35" stroke={belly} strokeWidth="2.6" strokeLinecap="round" />
      </>
    ),
    can: () => (
      <g transform="rotate(14 60 36)">
        <path d="M42 12 H78 V60 H42 Z" fill={color} />
        <path d="M42 26 H78 V46 H42 Z" fill={fin} />
        <ellipse cx="60" cy="60" rx="18" ry="5" fill={color} />
        <ellipse cx="60" cy="12" rx="18" ry="5" fill={belly} />
        <path d="M62 11 Q78 -4 88 6" stroke={color} strokeWidth="4" fill="none" />
      </g>
    ),
  };
  return (
    <svg viewBox="0 0 120 72" className={className} role="img" aria-label={hidden ? "아직 못 만난 물고기" : fish.name}>
      {art[shape]()}
    </svg>
  );
}
