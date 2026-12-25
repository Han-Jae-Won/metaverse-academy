"use client";

import { memo, type ReactNode } from "react";
import type { Backdrop, Creature, Mood, Prop, Scene, Thing } from "@/lib/bookStories";

/**
 * Cut-paper pictures for the English picture books. A page is 320 by 200; every figure is drawn with its feet
 * at (0, 0), so a story only says what stands where.
 */
const INK = "#3a2f2a";

export const BookPicture = memo(function BookPicture({ scene, label, className = "" }: { scene: Scene; label?: string; className?: string }) {
  return (
    <svg viewBox="0 0 320 200" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={`block w-full ${className}`}>
      {BACKDROPS[scene.bg]}
      {/* behind the figures, so it never crosses a face */}
      {WEATHER[scene.bg]}
      {scene.things.map((it, i) => (
        <Figure key={i} it={it} />
      ))}
    </svg>
  );
});

function Figure({ it }: { it: Thing }) {
  const s = it.s ?? 1;
  return (
    <g transform={`translate(${it.x} ${it.y}) scale(${it.flip ? -s : s} ${s})`}>
      {it.is in COATS ? <Animal kind={it.is as Creature} it={it} /> : PROPS[it.is as Prop](it)}
    </g>
  );
}

/* ---------------- backdrops ---------------- */

/** Points spread evenly but not in rows, as [x, y, radius]. */
const scatter = (n: number, height: number) => Array.from({ length: n }, (_, i) => [Math.round(((i * 0.61803) % 1) * 320), Math.round((((i + 0.5) * 0.7548) % 1) * height), 1.6 + (i % 3) * 0.7]);
const SKY = <rect width="320" height="200" fill="#cfe8ee" />;
const wall = (paper: string, floor: string, extra?: ReactNode) => (
  <>
    <rect width="320" height="200" fill={paper} />
    {Array.from({ length: 11 }, (_, i) => (
      <rect key={i} x={i * 32 - 4} width="8" height="142" fill="#fff" opacity="0.28" />
    ))}
    {extra}
    <rect y="142" width="320" height="58" fill={floor} />
    <rect y="138" width="320" height="6" fill="#fff" opacity="0.8" />
    <ellipse cx="160" cy="180" rx="118" ry="15" fill="#fff" opacity="0.28" />
  </>
);
const hills = (back: string, front: string) => (
  <>
    <path d="M0 128C46 92 96 96 140 122C188 92 262 88 320 124V200H0Z" fill={back} />
    <path d="M0 150C70 130 132 146 190 142C240 138 290 140 320 148V200H0Z" fill={front} />
  </>
);
const waves = (tones: [string, string, string]) => (
  <>
    <rect y="118" width="320" height="82" fill={tones[0]} />
    <path d="M0 142q20-9 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0V200H0Z" fill={tones[1]} />
    <path d="M-20 170q20-9 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0V200H-20Z" fill={tones[2]} />
  </>
);
const puff = (x: number, y: number, s: number, fill = "#fff") => (
  <path key={`${x},${y}`} transform={`translate(${x} ${y}) scale(${s})`} d="M-26 10a10 10 0 0 1 2-19a14 14 0 0 1 26-5a12 12 0 0 1 20 9a9 9 0 0 1 0 15Z" fill={fill} />
);

const bedroom = (outside: string) =>
  wall(
    "#cfd8ee",
    "#a98f7c",
    <g>
      <rect x="208" y="24" width="76" height="66" rx="5" fill="#fff" />
      <rect x="213" y="29" width="66" height="56" fill={outside} />
      <path d="M200 22h20q0 40-18 72h-6ZM292 22h-20q0 40 18 72h6Z" fill="#e59a86" />
    </g>,
  );

const BACKDROPS: Record<Backdrop, ReactNode> = {
  meadow: (
    <>
      {SKY}
      {puff(62, 40, 0.9)}
      {puff(196, 30, 0.65)}
      {hills("#a9cf8d", "#86b867")}
      {[[24, 190], [66, 160], [140, 192], [236, 158], [300, 190]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y}l-3-7m3 7v-9m0 9l3-7`} stroke="#5f9148" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      ))}
    </>
  ),
  rain: (
    <>
      <rect width="320" height="200" fill="#a9bcc8" />
      {puff(60, 28, 1.5, "#8499a8")}
      {puff(160, 20, 1.7, "#7b909f")}
      {puff(262, 30, 1.5, "#8499a8")}
      {hills("#86a585", "#6f9468")}
      <ellipse cx="54" cy="188" rx="34" ry="5" fill="#a9c6d3" />
      <ellipse cx="268" cy="190" rx="38" ry="5" fill="#a9c6d3" />
    </>
  ),
  snow: (
    <>
      <rect width="320" height="200" fill="#b9cbdc" />
      {hills("#dfe8ef", "#f7fafc")}
      {[30, 292].map((x) => (
        <g key={x} transform={`translate(${x} 146)`}>
          <rect x="-3" y="-8" width="6" height="10" fill="#7a5a44" />
          <path d="M-20-6L0-34L20-6ZM-15-22L0-46L15-22Z" fill="#5f8474" />
          <path d="M-8-35L0-46L8-35Q0-30-8-35Z" fill="#fff" />
        </g>
      ))}
    </>
  ),
  autumn: (
    <>
      <rect width="320" height="200" fill="#f3e2c0" />
      {puff(230, 38, 0.9, "#fff8e8")}
      {hills("#e0b765", "#cf9a4a")}
    </>
  ),
  room: wall(
    "#f6dfc0",
    "#c99a6b",
    <g>
      <rect x="24" y="30" width="62" height="58" rx="5" fill="#fff" />
      <rect x="29" y="35" width="52" height="48" fill="#bfe1ec" />
      <path d="M55 35v48M29 59h52" stroke="#fff" strokeWidth="4" />
    </g>,
  ),
  bedroom: bedroom("#cfe8ee"),
  nightroom: bedroom("#5b71a6"),
  sea: (
    <>
      {SKY}
      {puff(64, 44, 1)}
      {puff(176, 32, 0.7)}
      {waves(["#7cc0d0", "#5fadc4", "#4896b4"])}
    </>
  ),
  nightsea: (
    <>
      <rect width="320" height="200" fill="#2c3a66" />
      {scatter(24, 104).map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * 0.6} fill="#fdf3cf" />)}
      {waves(["#31507f", "#2a4572", "#223a63"])}
    </>
  ),
};

const WEATHER: Partial<Record<Backdrop, ReactNode>> = {
  rain: (
    <path
      d={scatter(46, 184).map(([x, y]) => `M${x} ${y}l-3 11`).join("")}
      stroke="#eaf4f8"
      strokeWidth="1.7"
      strokeLinecap="round"
      opacity="0.8"
    />
  ),
  snow: (
    <g fill="#fff">
      {scatter(44, 190).map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} />
      ))}
    </g>
  ),
};

/* ---------------- animals ---------------- */

const COATS: Record<Creature, { fur: string; belly: string; ear: string }> = {
  bear: { fur: "#a06a45", belly: "#e2bd93", ear: "#d99c7c" },
  rabbit: { fur: "#f4ece2", belly: "#ffffff", ear: "#f0b7b0" },
  fox: { fur: "#df7436", belly: "#fff1df", ear: "#5a3a2c" },
  cat: { fur: "#77869f", belly: "#e8edf3", ear: "#efb3ad" },
  dog: { fur: "#ecc88f", belly: "#fff4e0", ear: "#96613c" },
};

const EARS: Record<Creature, (c: (typeof COATS)[Creature]) => ReactNode> = {
  bear: (c) => both((e) => (
    <g key={e}>
      <circle cx={e * 13} cy="-61" r="7" fill={c.fur} />
      <circle cx={e * 13} cy="-61" r="3.6" fill={c.ear} />
    </g>
  )),
  rabbit: (c) => both((e) => (
    <g key={e} transform={`rotate(${e * 10} ${e * 7} -60)`}>
      <ellipse cx={e * 7} cy="-74" rx="5.5" ry="17" fill={c.fur} />
      <ellipse cx={e * 7} cy="-73" rx="2.6" ry="12" fill={c.ear} />
    </g>
  )),
  fox: (c) => both((e) => (
    <g key={e}>
      <path d={`M${e * 3}-60L${e * 17}-76L${e * 18}-50Z`} fill={c.fur} />
      <path d={`M${e * 11}-66L${e * 17}-76L${e * 17.4}-63Z`} fill={c.ear} />
    </g>
  )),
  cat: (c) => both((e) => (
    <g key={e}>
      <path d={`M${e * 3}-60L${e * 14}-73L${e * 18}-51Z`} fill={c.fur} />
      <path d={`M${e * 9}-62L${e * 13.4}-68.5L${e * 15}-57Z`} fill={c.ear} />
    </g>
  )),
  dog: (c) => both((e) => <ellipse key={e} cx={e * 17} cy="-47" rx="6" ry="13" transform={`rotate(${e * -14} ${e * 17} -50)`} fill={c.ear} />),
};
const both = (draw: (e: 1 | -1) => ReactNode) => ([-1, 1] as const).map(draw);

function Tail({ kind, c }: { kind: Creature; c: (typeof COATS)[Creature] }) {
  if (kind === "fox")
    return (
      <>
        <path d="M10-8C34-4 40-24 32-40C28-26 20-24 10-20Z" fill={c.fur} />
        <path d="M34.6-28C36-34 34-37 32-40C30-34 28-31 26-28.500Q31-26 34.6-28Z" fill={c.belly} />
      </>
    );
  if (kind === "cat") return <path d="M12-8C30-6 30-22 25-30" stroke={c.fur} strokeWidth="5.5" strokeLinecap="round" fill="none" />;
  if (kind === "dog") return <path d="M12-12C22-14 25-20 24-27" stroke={c.fur} strokeWidth="6" strokeLinecap="round" fill="none" />;
  return <circle cx="15" cy="-10" r="5" fill={kind === "rabbit" ? "#fff" : c.fur} />;
}

function Face({ mood = "happy", y = 0, wide = 7 }: { mood?: Mood; y?: number; wide?: number }) {
  return (
    <g transform={`translate(0 ${y})`} stroke={INK} strokeWidth="1.7" strokeLinecap="round" fill="none">
      {both((e) =>
        mood === "sleep" ? (
          <path key={e} d={`M${e * wide - 3}-1q3 3.5 6 0`} />
        ) : (
          <g key={e} stroke="none">
            <circle cx={e * wide} cy="-1" r={mood === "wow" ? 3 : 2.4} fill={INK} />
            <circle cx={e * wide + 0.8} cy="-1.9" r="0.8" fill="#fff" />
          </g>
        ),
      )}
      {mood === "sad" && both((e) => <path key={e} d={`M${e * (wide - 2.5)}-7.500L${e * (wide + 3)}-5.5`} />)}
    </g>
  );
}

function Mouth({ mood = "happy" }: { mood?: Mood }) {
  if (mood === "wow") return <ellipse cy="-36.5" rx="2.4" ry="2.9" fill="#8d3b34" />;
  return <path d={mood === "sad" ? "M-3-35.500q3-3 6 0" : mood === "sleep" ? "M-2-37q2 1.5 4 0" : "M-4-38.500q4 4.5 8 0"} stroke={INK} strokeWidth="1.6" strokeLinecap="round" fill="none" />;
}

/** Stands 65 high. The right hand (+x) holds things. */
function Animal({ kind, it }: { kind: Creature; it: Thing }) {
  const c = COATS[kind];
  const line = kind === "rabbit" ? "#d8c9ba" : "none";
  return (
    <g>
      <ellipse cy="0" rx="19" ry="3.5" fill="#000" opacity="0.13" />
      <Tail kind={kind} c={c} />
      {both((e) => (
        <ellipse key={e} cx={e * 8} cy="-3" rx="7" ry="4" fill={c.fur} stroke={line} />
      ))}
      {!it.up && <path d="M-12-26Q-20-20-17-12" stroke={kind === "rabbit" ? "#eadfd2" : c.fur} strokeWidth="6.5" strokeLinecap="round" fill="none" />}
      <path d="M-15-6C-17-24-10-34 0-34S17-24 15-6Q0 1-15-6Z" fill={c.fur} stroke={line} />
      <path d="M-8.5-6C-10-18-6-24 0-24S10-18 8.5-6Q0-2-8.5-6Z" fill={c.belly} />
      {it.up && both((e) => <path key={e} d={`M${e * 11}-25Q${e * 20}-28 ${e * 23}-38`} stroke={kind === "rabbit" ? "#eadfd2" : c.fur} strokeWidth="6.5" strokeLinecap="round" fill="none" />)}
      {EARS[kind](c)}
      <ellipse cy="-47" rx="19" ry="17" fill={c.fur} stroke={line} />
      {kind === "fox" ? <path d="M-18.5-44C-10-46-5-42 0-46C5-42 10-46 18.5-44C16-33 8-30 0-30S-16-33-18.5-44Z" fill={c.belly} /> : <ellipse cy="-40" rx="9" ry="7" fill={c.belly} />}
      {kind === "cat" && <path d="M-4-62v5M0-63v6.500M4-62v5" stroke="#56647c" strokeWidth="2" strokeLinecap="round" />}
      {kind === "dog" && <ellipse cx="7" cy="-50" rx="6" ry="6.5" fill={c.ear} opacity="0.55" />}
      <Face mood={it.mood} y={-48} />
      {both((e) => (
        <circle key={e} cx={e * 12.5} cy="-42" r="3" fill="#ef8f7d" opacity="0.55" />
      ))}
      <ellipse cy="-43" rx="2.9" ry="2.1" fill={kind === "rabbit" || kind === "cat" ? "#dd8078" : INK} />
      <Mouth mood={it.mood} />
      {kind === "cat" && both((e) => <path key={e} d={`M${e * 10}-40l${e * 9}-1.500M${e * 10}-38l${e * 9} 1`} stroke="#56647c" strokeWidth="0.9" />)}
      {it.hat && (
        <g transform="translate(0 -60)">
          <path d="M-11 0C-11-14 11-14 11 0Z" fill={it.hat} stroke="#00000022" />
          <rect x="-16" y="-2.5" width="32" height="5" rx="2.5" fill={it.hat} stroke="#00000033" />
          <circle cy="-11" r="3.2" fill="#fff" />
        </g>
      )}
      {it.hold && (
        <>
          <g transform={it.hold === "book" ? "translate(3 -10)" : `translate(${it.up ? 24 : 16} ${it.up ? -40 : -14})`}>{PROPS[it.hold]({ is: it.hold, x: 0, y: 0 })}</g>
          {it.hold === "book" && <circle cx="-13" cy="-15" r="4" fill={kind === "rabbit" ? "#eadfd2" : c.fur} />}
        </>
      )}
      {!it.up && (
        <path d={it.hold ? "M12-25Q19-20 15-14" : "M12-26Q20-20 17-12"} stroke={kind === "rabbit" ? "#eadfd2" : c.fur} strokeWidth="6.5" strokeLinecap="round" fill="none" />
      )}
    </g>
  );
}

/* ---------------- things ---------------- */

const petals = (n: number, r: number, rx: number, ry: number, fill: string) =>
  Array.from({ length: n }, (_, i) => <ellipse key={i} cx="0" cy={-r} rx={rx} ry={ry} transform={`rotate(${(360 / n) * i})`} fill={fill} />);

const PROPS: Record<Prop, (it: Thing) => ReactNode> = {
  duck: () => (
    <>
      <ellipse rx="17" ry="3" fill="#000" opacity="0.12" />
      <path d="M-5-3v3h-4M4-3v3h-4" stroke="#e07b2f" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M-22-19C-18-14-14-17-8-17C4-19 16-18 16-10C16-3 6-2-3-2C-15-2-21-9-22-19Z" fill="#f6cb45" />
      <circle cx="11" cy="-26" r="10" fill="#f6cb45" />
      <path d="M19-28q9 1 9 4q-5 3-10 0Z" fill="#e9862f" />
      <circle cx="14" cy="-28.5" r="1.9" fill={INK} />
      <path d="M-9-13q8-4 13 1q-5 6-13-1Z" fill="#e0ab2b" />
    </>
  ),
  turtle: (it) => (
    <>
      <ellipse rx="26" ry="3.5" fill="#000" opacity="0.12" />
      <path d="M-15-7v6M-6-6v5M8-6v5M16-7v6" stroke="#8cb56a" strokeWidth="7" strokeLinecap="round" />
      <path d="M-22-9l-9 4l9 2Z" fill="#8cb56a" />
      <path d="M16-14C24-14 22-24 28-26" stroke="#8cb56a" strokeWidth="9" strokeLinecap="round" fill="none" />
      <circle cx="30" cy="-29" r="9.5" fill="#9cc479" />
      <path d="M-24-8C-24-30-12-36 0-36S22-28 22-8Z" fill="#b0703f" />
      <path d="M-24-8q23 6 46 0v-3h-46Z" fill="#e6c48e" />
      <path d="M-8-31l8 6l9-5M0-25v8M-15-14l15-3l15 3" stroke="#8a5230" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {it.mood === "sleep" ? <path d="M30-30q3 3 6 0" stroke={INK} strokeWidth="1.7" strokeLinecap="round" fill="none" /> : <circle cx="33" cy="-31" r="2.1" fill={INK} />}
      <path d={it.mood === "sad" ? "M32-24q3-2 5 0" : "M31-26q3 3 7 0"} stroke={INK} strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <circle cx="27" cy="-26" r="2.2" fill="#ef8f7d" opacity="0.6" />
      {it.hold && <g transform="translate(-2 -35)">{PROPS[it.hold]({ is: it.hold, x: 0, y: 0 })}</g>}
    </>
  ),
  tree: (it) => (
    <>
      <ellipse rx="20" ry="3.5" fill="#000" opacity="0.12" />
      <path d="M-6 0C-3-14-4-28-5-40H6C4-28 4-14 8 0Z" fill="#8a5f3f" />
      <circle cx="-17" cy="-50" r="17" fill={it.tone ?? "#5f9a51"} />
      <circle cx="17" cy="-50" r="17" fill={it.tone ?? "#5f9a51"} />
      <circle cy="-66" r="22" fill={it.tone ?? "#6fab5c"} />
      <circle cx="-7" cy="-72" r="8" fill="#fff" opacity="0.16" />
    </>
  ),
  bush: (it) => <path d="M-26 0a11 11 0 0 1 2-20a14 14 0 0 1 25-6a13 13 0 0 1 22 10a9 9 0 0 1 2 16Z" fill={it.tone ?? "#5f9a51"} />,
  pond: () => (
    <>
      <ellipse cy="-9" rx="58" ry="15" fill="#6f9a55" />
      <ellipse cy="-9" rx="53" ry="12" fill="#79bdd0" />
      <path d="M-34-11h15M12-4h20M-8-15h12" stroke="#d9f0f5" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="38" cy="-12" rx="7" ry="2.6" fill="#8cc06c" />
    </>
  ),
  table: () => (
    <>
      <path d="M-30-40V-2M30-40V-2" stroke="#8a5a38" strokeWidth="5" strokeLinecap="round" />
      <rect x="-38" y="-45" width="76" height="7" rx="3" fill="#b77a4b" />
      <path d="M-38-45h76v3h-76Z" fill="#d29a68" />
    </>
  ),
  bed: () => (
    <>
      <rect x="-62" y="-52" width="7" height="52" rx="3" fill="#8a5a38" />
      <rect x="55" y="-32" width="7" height="32" rx="3" fill="#8a5a38" />
      <rect x="-56" y="-24" width="112" height="16" rx="3" fill="#b77a4b" />
      <rect x="-54" y="-32" width="30" height="13" rx="6" fill="#fff" />
      <path d="M-26-22C-22-38 20-40 56-28V-14H-26Z" fill="#5d8fb8" />
      <path d="M-26-22C-24-30-18-33-10-34L-8-14H-26Z" fill="#fff" opacity="0.75" />
    </>
  ),
  house: () => (
    <>
      <rect x="-26" y="-40" width="52" height="40" fill="#f7e3c4" />
      <path d="M12-62h9v18h-9Z" fill="#9b5a45" />
      <path d="M-34-38L0-68L34-38Z" fill="#c4553f" />
      <path d="M-6 0v-19a7 7 0 0 1 14 0V0Z" fill="#7a5238" />
      <circle cx="4.5" cy="-10" r="1.3" fill="#f6cb45" />
      <rect x="-21" y="-29" width="11" height="11" rx="1.5" fill="#ffe08a" stroke="#fff" strokeWidth="2" />
      <rect x="12" y="-29" width="10" height="11" rx="1.5" fill="#ffe08a" stroke="#fff" strokeWidth="2" />
    </>
  ),
  boat: (it) => (
    <>
      <path d="M14-12V-62" stroke="#8a5a38" strokeWidth="3" strokeLinecap="round" />
      <path d="M17-60C36-48 38-30 36-18H17Z" fill="#fff" />
      <path d="M-40-14H42C38 2 30 6 22 6H-22C-32 6-38-2-40-14Z" fill={it.tone ?? "#d8452f"} />
      <path d="M-40-14H42l-1.5 5h-79Z" fill="#fff" opacity="0.85" />
    </>
  ),
  sun: () => (
    <>
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d="M0-23v-8" transform={`rotate(${i * 36})`} stroke="#f2b632" strokeWidth="4" strokeLinecap="round" />
      ))}
      <circle r="18" fill="#f8c948" />
      <Face y={1} wide={6} />
      <path d="M-4 5q4 4 8 0" stroke={INK} strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </>
  ),
  moon: (it) => (
    <>
      <circle r="33" fill="#fdf0b8" opacity="0.16" />
      <circle r="22" fill="#fbe9a6" />
      <circle cx="-11" cy="-11" r="3.2" fill="#ecd17e" />
      <circle cx="12" cy="-13" r="2" fill="#ecd17e" />
      <Face y={1} mood={it.mood} />
      <path d="M-4 7q4 4 8 0" stroke={INK} strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </>
  ),
  cloud: (it) => puff(0, 0, 1.2, it.tone),
  umbrella: (it) => (
    <>
      <path d="M0-76V-6" stroke="#6b4a35" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M-44-44C-40-72-16-78 0-78S40-72 44-44q-7-6-14.6 0q-7-6-14.7 0q-7-6-14.7 0q-7-6-14.7 0q-7-6-14.6 0Z" fill={it.tone ?? "#d8452f"} />
      <path d="M-14.7-44C-13-66-5-76 0-78C5-76 13-66 14.7-44q-7-6-14.7 0q-7-6-14.7 0Z" fill="#fff" opacity="0.22" />
      <circle cy="-79" r="2.2" fill="#6b4a35" />
    </>
  ),
  rainbow: () => (
    <g fill="none" strokeWidth="6.5">
      {["#e2574c", "#ef9a45", "#f5d257", "#7dbb63", "#5a9ccb", "#8d74b8"].map((c, i) => (
        <path key={c} d={`M${-90 + i * 6.5} 0A${90 - i * 6.5} ${78 - i * 6.5} 0 0 1 ${90 - i * 6.5} 0`} stroke={c} />
      ))}
    </g>
  ),
  letter: () => (
    <>
      <rect x="-11" y="-14" width="22" height="15" rx="1.5" fill="#fff" stroke="#b9a48c" />
      <path d="M-11-13L0-5L11-13" stroke="#b9a48c" strokeWidth="1.3" fill="none" />
      <circle cy="-5" r="2.8" fill="#d8452f" />
    </>
  ),
  mound: () => (
    <>
      <path d="M-24 0C-20-13 20-13 24 0Z" fill="#8c6243" />
      <circle cx="-9" cy="-4" r="1.5" fill="#6e4a31" />
      <circle cx="8" cy="-3" r="1.5" fill="#6e4a31" />
      <circle cx="1" cy="-7" r="1.2" fill="#6e4a31" />
    </>
  ),
  sprout: () => (
    <>
      <path d="M0 0C1-6 0-10 0-15" stroke="#5f9a3f" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M0-14C-13-14-14-23-13-26C-4-25 0-21 0-14Z" fill="#8cc25a" />
      <path d="M0-14C12-13 15-21 14-25C6-25 1-21 0-14Z" fill="#76b04a" />
    </>
  ),
  sunflower: () => (
    <>
      <path d="M0 0V-70" stroke="#5f9a3f" strokeWidth="5" strokeLinecap="round" />
      <path d="M0-22C-20-20-25-32-25-38C-12-38-2-32 0-22ZM0-34C18-32 23-42 23-49C10-49 2-44 0-34Z" fill="#76b04a" />
      <g transform="translate(0 -82)">
        {petals(12, 17, 5.5, 10, "#f5c338")}
        <circle r="13.5" fill="#7a4e2c" />
        <circle r="9" fill="#8f5f37" />
        <Face y={0} wide={4.5} />
      </g>
    </>
  ),
  can: () => (
    <>
      <path d="M12-6L28-20l3 3L13 6Z" fill="#4d8f9c" />
      <rect x="-12" y="-14" width="25" height="22" rx="3" fill="#5fa9b7" />
      <path d="M-10-12C-24-14-24 6-12 5" stroke="#4d8f9c" strokeWidth="3.5" fill="none" />
      <path d="M31-15l3 7M35-17l5 7M28-12l1 8" stroke="#8fd0e2" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  apple: () => (
    <>
      <path d="M0-12C-10-16-12-4-7 0C-4 2-2 1 0 0C2 1 4 2 7 0C12-4 10-16 0-12Z" fill="#d8402f" />
      <path d="M0-12q0-4 2-6" stroke="#6b4a35" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M1-14q5-5 9-2q-4 4-9 2Z" fill="#76b04a" />
      <ellipse cx="-4.5" cy="-8" rx="1.5" ry="2.5" fill="#fff" opacity="0.6" />
    </>
  ),
  soup: () => (
    <>
      <path d="M-15-11H15C15-2 8 0 5 0H-5C-8 0-15-2-15-11Z" fill="#5d8fb8" />
      <ellipse cy="-11" rx="15" ry="3.5" fill="#e9943f" />
      <path d="M-6-18q-3-4 0-7t0-7M5-18q-3-4 0-7t0-7" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </>
  ),
  ball: () => (
    <>
      <circle cy="-11" r="11" fill="#d8452f" />
      <path d="M-11-11q11-7 22 0q-11 7-22 0Z" fill="#fff" />
      <path d="M0-22q-7 11 0 22q7-11 0-22Z" fill="#f2c230" />
    </>
  ),
  basin: () => (
    <>
      <path d="M-6-28h12l3 28H-9Z" fill="#dfe6ea" />
      <path d="M-28-44H28C27-30 14-26 8-26H-8C-14-26-27-30-28-44Z" fill="#f4f7f8" stroke="#c4d0d6" />
      <ellipse cy="-44" rx="28" ry="5" fill="#8fd0e2" stroke="#c4d0d6" />
      {[[-34, -58, 4], [-22, -66, 5.5], [-8, -58, 3.5], [6, -64, 4.5], [-40, -72, 3]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill="#fff" stroke="#9fd3e2" opacity="0.9" />
      ))}
    </>
  ),
  flower: () => (
    <>
      <path d="M0 0V-14" stroke="#5f9a3f" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M0-3q-7 0-8-6q7 0 8 6Z" fill="#76b04a" />
      <g transform="translate(0 -18)">
        {petals(6, 5, 3, 4, "#ec7f9a")}
        <circle r="3.2" fill="#f6cb45" />
      </g>
    </>
  ),
  box: () => (
    <>
      <path d="M-22-30H22V0H-22Z" fill="#d0a06a" />
      <path d="M-22-30L-30-38H-8L0-30ZM22-30L30-38H8L0-30Z" fill="#b98753" />
      <path d="M-4-30h8v11h-8Z" fill="#efdcb8" />
    </>
  ),
  book: () => (
    <>
      <path d="M-15-14Q-7-18 0-14Q7-18 15-14V3Q7 0 0 3Q-7 0-15 3Z" fill="#3f74b5" />
      <path d="M-13-14.500Q-6-17 0-13Q6-17 13-14.500V1Q6-1 0 2Q-6-1-13 1Z" fill="#fff" />
      <path d="M0-13V2M-10-10q4-2 7 0M-10-6q4-2 7 0M3-10q4-2 7 0M3-6q4-2 7 0" stroke="#b9a48c" strokeWidth="1.1" fill="none" />
    </>
  ),
  leaves: () =>
    [[-70, -52], [-20, -76], [30, -40], [84, -70], [120, -20], [-104, 4], [-36, 6], [66, 2], [-120, 62], [-14, 66], [104, 56], [136, 70], [-60, 72], [48, 72]].map(([x, y], i) => (
      <path key={x} transform={`translate(${x} ${y}) rotate(${i * 67})`} d="M0-8C7-4 7 4 0 8C-7 4-7-4 0-8Z" fill={["#d9632b", "#e9a13b", "#b8482f"][i % 3]} />
    )),
  moonroad: () => (
    <g fill="#fbe9a6">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <ellipse key={i} cx={(i % 2 ? 1 : -1) * 3} cy={-6 - i * 13} rx={34 - i * 4.5} ry={4 - i * 0.35} opacity={0.85 - i * 0.05} />
      ))}
    </g>
  ),
  hearts: () => (
    <g fill="#ea7f86">
      {[[-22, 0, 0.9], [0, -14, 1.3], [24, -2, 1]].map(([x, y, s]) => (
        <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M0 7C-12-1-7-9 0-3C7-9 12-1 0 7Z" />
      ))}
    </g>
  ),
  zzz: () => <path d="M0 0h10l-10 11h10M16-18h8l-8 9h8M29-32h6l-6 7h6" stroke="#5b71a6" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />,
};
