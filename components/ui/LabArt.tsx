"use client";

import { RAMP_LENGTH, rollOf, measure, type Seed, type Setup, type Stage } from "@/lib/labScience";

const FRAME = "mx-auto block w-full select-none rounded-2xl";

/* ---------------- volcano ---------------- */

const LIQUID = ["#e9dfb8", "#f2d64b", "#bfe0ee"];
const CRATER = 150;
const CM = 4.2;
/** How long the foam takes to reach the top, in seconds. */
export const ERUPTION = 1.9;

/** `t` seconds after pouring; null before that. */
export function VolcanoPicture({ setup, t }: { setup: Setup; t: number | null }) {
  const [soda, liquid, cups, soap] = setup;
  const top = measure("volcano", setup)[0];
  const k = t === null ? 0 : Math.min(1, t / ERUPTION);
  const rise = 1 - (1 - k) ** 3;
  const h = top * CM * rise;
  const blobs = Math.ceil(h / 7);
  const r = soap ? 13 : 10;
  return (
    <svg viewBox="0 0 400 250" className={`${FRAME} max-h-[29dvh] bg-[#dcebf0] sm:max-h-[34dvh] short:max-h-[37dvh]`} role="img" aria-label={`화산 모형. ${t === null ? "아직 붓지 않았어요" : top ? `거품이 ${top}cm까지 솟았어요` : "거품이 나지 않았어요"}`}>
      <rect y={226} width={400} height={24} fill="#b98d62" />
      <rect y={226} width={400} height={4} fill="#d2a878" />
      {/* height scale, from the crater up */}
      {[0, 10, 20, 30].map((cm) => (
        <g key={cm}>
          <path d={`M330 ${CRATER - cm * CM}H346`} stroke="#5f7680" strokeWidth={2} />
          <text x={352} y={CRATER - cm * CM + 5} fontSize={15} fontWeight={600} fill="#44575f">
            {cm}cm
          </text>
        </g>
      ))}
      <path d={`M330 ${CRATER}V${CRATER - 30 * CM}`} stroke="#5f7680" strokeWidth={2} />
      {top > 0 && k === 1 && <path d={`M214 ${CRATER - top * CM}H330`} stroke="#c2412d" strokeWidth={2} strokeDasharray="5 5" />}
      {/* foam above the crater */}
      <g fill="#e2705c">
        {Array.from({ length: blobs }, (_, i) => {
          const up = Math.min(h, i * 7);
          const spread = 13 + 9 * Math.sin((i / Math.max(1, blobs)) * Math.PI * 0.9 + 0.5);
          return (
            <g key={i} transform={`translate(200 ${CRATER - up + r * 0.7})`} opacity={soap ? 1 : 0.9}>
              <circle cx={-spread * 0.7 + Math.sin(i * 2.3 + k * 9) * 3} r={r} />
              <circle cx={spread * 0.7 + Math.cos(i * 1.7 + k * 9) * 3} r={r * 0.9} />
              <circle cx={Math.sin(i * 3.1) * 5} r={r * 1.1} fill={i % 2 ? "#ee8b76" : "#e2705c"} />
              <circle cx={-spread * 0.4} cy={-2} r={r * 0.28} fill="#f9c9bb" />
              {soap > 0 && <circle cx={spread * 0.5} cy={2} r={r * 0.34} fill="#fbdcd2" />}
            </g>
          );
        })}
      </g>
      <path d="M92 228C130 214 158 176 174 150H226C242 176 270 214 308 228Z" fill="#7d5a45" />
      <path d="M226 150C242 176 270 214 308 228H226C222 204 214 172 208 150Z" fill="#6a4a38" />
      {/* foam running down the side */}
      {top > 0 && k > 0.25 && (
        <g stroke="#e2705c" strokeLinecap="round" fill="none" strokeWidth={13}>
          <path d="M186 154C178 176 164 194 146 210" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, (k - 0.25) * 1.3 * Math.min(1, top / 12))} />
          <path d="M213 154C220 178 234 196 252 212" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, (k - 0.3) * 1.4 * Math.min(1, top / 12))} />
        </g>
      )}
      <ellipse cx={200} cy={150} rx={26} ry={6} fill={top && k > 0 ? "#e2705c" : t !== null ? "#a9cfdd" : "#4d3529"} />
      {/* what goes in: spoons of soda, the measuring cup, soap */}
      <g>
        {Array.from({ length: soda + 1 }, (_, i) => (
          <g key={i} transform={`translate(${26 + i * 22} 214)`}>
            <path d="M0 0V-34" stroke="#7f8c93" strokeWidth={3} strokeLinecap="round" />
            <ellipse rx={9} ry={6} fill="#9aa7ad" />
            {t === null && <path d="M-8-1C-6-9 6-9 8-1Z" fill="#fff" />}
          </g>
        ))}
        <g transform="translate(22 88)">
          <rect x={3} y={64 - (t === null ? (cups + 1) * 15 : 0)} width={42} height={t === null ? (cups + 1) * 15 : 0} fill={LIQUID[liquid]} />
          <path d="M0 0L3 64H45L48 0" fill="none" stroke="#6d8189" strokeWidth={3} strokeLinejoin="round" />
          {[1, 2, 3, 4].map((n) => (
            <path key={n} d={`M36 ${64 - n * 15}H45`} stroke="#6d8189" strokeWidth={2} />
          ))}
        </g>
        {soap > 0 && (
          <g transform="translate(92 98)">
            <rect x={0} y={16} width={24} height={38} rx={6} fill="#3f8f6b" />
            <rect x={8} y={4} width={8} height={12} fill="#e8efe9" />
            <path d="M4 32h16" stroke="#cfe8da" strokeWidth={5} strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  );
}

/* ---------------- ramp ---------------- */

const FLOOR = [
  { top: "#d9a566", body: "#b9834a" },
  { top: "#a9536a", body: "#7f3a4e" },
  { top: "#6c9b46", body: "#4d7431" },
];
const BALL = [
  { fill: "#c9935a", mark: "#8d5f33" },
  { fill: "#8fd0d6", mark: "#eafafa" },
  { fill: "#8a939b", mark: "#4c545b" },
];
const FOOT = 112;
const GROUND = 160;
const M = 44;

export function RampPicture({ setup, t }: { setup: Setup; t: number | null }) {
  const [ball, height, floor] = setup;
  const roll = rollOf(setup);
  const s = t === null ? 0 : roll.at(t);
  const rise = (height + 1) * 30;
  const slope = Math.atan2(rise, 92);
  const r = 9;
  const onRamp = s < RAMP_LENGTH;
  const x = onRamp ? FOOT - 92 * (1 - s) + Math.sin(slope) * r : FOOT + Math.sin(slope) * r * Math.max(0, 1 - (s - 1) * 6) + (s - 1) * M;
  const y = onRamp ? GROUND - rise * (1 - s) - Math.cos(slope) * r : GROUND - r;
  const over = t !== null && t >= roll.total;
  const f = FLOOR[floor];
  return (
    <svg viewBox="0 0 400 200" className={`${FRAME} max-h-[34dvh] bg-[#f3ead8] short:max-h-[37dvh]`} role="img" aria-label={`빗면과 공. ${over ? `공이 ${roll.distance.toFixed(1)}m 굴러갔어요` : "공이 빗면 위에 있어요"}`}>
      <rect y={GROUND} width={400} height={40} fill={f.body} />
      <rect y={GROUND} width={400} height={6} fill={f.top} />
      {floor > 0 && <path d={Array.from({ length: 67 }, (_, i) => `M${i * 6 + 2} ${GROUND + 1}l${floor === 2 ? (i % 2 ? 2 : -2) : 0} ${floor === 2 ? -5 : -2.5}`).join("")} stroke={f.top} strokeWidth={2} strokeLinecap="round" />}
      {[0, 1, 2, 3, 4, 5, 6].map((m) => (
        <g key={m}>
          <path d={`M${FOOT + m * M} ${GROUND + 6}v7`} stroke="#fff" strokeWidth={2} />
          <text x={FOOT + m * M} y={GROUND + 30} textAnchor="middle" fontSize={15} fontWeight={600} fill="#fff">
            {m}m
          </text>
        </g>
      ))}
      {/* books under the ramp, 10 cm each */}
      {Array.from({ length: height + 1 }, (_, i) => (
        <g key={i}>
          <rect x={18} y={GROUND - (i + 1) * 30 + 3} width={Math.max(10, 80 * (1 - (i + 1) / (height + 1)) + 12)} height={27} rx={2} fill={["#3f6f8f", "#c06a3e", "#5b7f52"][i]} />
          <rect x={18} y={GROUND - (i + 1) * 30 + 8} width={5} height={17} fill="#ffffff88" />
        </g>
      ))}
      <path d={`M20 ${GROUND - rise}L${FOOT} ${GROUND}`} stroke="#8a6844" strokeWidth={6} strokeLinecap="round" />
      <g transform={`translate(${x} ${y}) rotate(${(s / 0.3) * 57.3})`}>
        <circle r={r} fill={BALL[ball].fill} stroke={BALL[ball].mark} strokeWidth={1.5} />
        <path d={`M${-r + 2} 0H${r - 2}`} stroke={BALL[ball].mark} strokeWidth={3} strokeLinecap="round" />
      </g>
      {over && (
        <g transform={`translate(${FOOT + roll.distance * M} ${GROUND})`}>
          <path d="M0-14V-46" stroke="#33413e" strokeWidth={2.5} />
          <path d="M0-46L18-39L0-32Z" fill="#d6452f" />
        </g>
      )}
      <g transform="translate(316 12)">
        <rect width={72} height={30} rx={9} fill="#26322f" />
        <text x={36} y={21} textAnchor="middle" fontSize={17} fontWeight={700} fill="#fff" className="tabular-nums">
          {(t === null ? 0 : Math.min(t, roll.time)).toFixed(1)}초
        </text>
      </g>
    </svg>
  );
}

/* ---------------- plant ---------------- */

const SOIL = 232;
const order: Stage[] = ["soil", "sprout", "seedling", "leaves", "tall", "bud", "flower", "green", "pod", "ripe"];
const atLeast = (s: Stage, min: Stage) => order.indexOf(s) >= order.indexOf(min);

function Leaf({ x, y, side, size, seed, sag }: { x: number; y: number; side: number; size: number; seed: Seed; sag: boolean }) {
  const turn = sag ? 58 : -18;
  const color = sag ? "#93a05a" : "#4f8f3d";
  return (
    <g transform={`translate(${x} ${y}) scale(${side * size} ${size}) rotate(${turn})`}>
      <path d="M0 0H12" stroke={color} strokeWidth={3} />
      {seed.id === "tomato" ? (
        <g fill={color}>
          <path d="M8 0H34" stroke={color} strokeWidth={2.5} />
          {[14, 25].map((d) => (
            <g key={d}>
              <ellipse cx={d} cy={-7} rx={5} ry={8} transform={`rotate(25 ${d} -7)`} />
              <ellipse cx={d} cy={7} rx={5} ry={8} transform={`rotate(-25 ${d} 7)`} />
            </g>
          ))}
          <ellipse cx={38} rx={9} ry={6} />
        </g>
      ) : (
        <>
          <path d="M10 0C8-16 24-20 44 0C24 20 8 16 10 0Z" fill={color} />
          <path d="M12 0H36" stroke="#ffffff66" strokeWidth={1.5} />
        </>
      )}
    </g>
  );
}

function Bloom({ seed }: { seed: Seed }) {
  if (seed.id === "sunflower")
    return (
      <g>
        {Array.from({ length: 16 }, (_, i) => (
          <ellipse key={i} cy={-27} rx={6} ry={13} fill={i % 2 ? "#f2b41f" : "#f8c93c"} transform={`rotate(${i * 22.5})`} />
        ))}
        <circle r={18} fill="#6b4423" />
        <circle r={11} fill="#84572f" />
      </g>
    );
  if (seed.id === "morning")
    return (
      <g>
        <circle r={19} fill="#5b62c9" />
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d="M0 0L-3-18H3Z" fill="#b9bdf2" transform={`rotate(${a})`} />
        ))}
        <circle r={5} fill="#fff6d8" />
      </g>
    );
  const petal = seed.id === "bean" ? "#e9c7ea" : "#f5cf33";
  return (
    <g>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cy={-7} rx={4} ry={7} fill={petal} transform={`rotate(${a})`} />
      ))}
      <circle r={3} fill="#c98a1c" />
    </g>
  );
}

/** The plant after `day` waterings. `sag` is a plant that has gone without water. */
export function PlantPicture({ seed, day, sag = false, watering = false }: { seed: Seed; day: number; sag?: boolean; watering?: boolean }) {
  const now = day > 0 ? seed.days[Math.min(day, seed.days.length) - 1] : { cm: 0, stage: "soil" as Stage };
  const tallest = seed.days[seed.days.length - 1].cm;
  const h = now.cm ? 18 + 160 * Math.sqrt(now.cm / tallest) : 0;
  const top = SOIL - h;
  const { stage } = now;
  const leafy = atLeast(stage, "leaves");
  const leaves = leafy ? Math.max(1, Math.floor((h - 44) / 26)) : 0;
  const climbs = seed.id === "morning" && atLeast(stage, "tall");
  const stem = climbs
    ? `M150 ${SOIL}` + Array.from({ length: Math.ceil(h / 24) }, (_, i) => `Q${150 + (i % 2 ? -14 : 14)} ${SOIL - i * 24 - 12} 150 ${Math.max(top, SOIL - (i + 1) * 24)}`).join("")
    : `M150 ${SOIL}Q${sag ? 156 : 147} ${SOIL - h / 2} 150 ${top}`;
  const single = seed.id === "sunflower" || seed.id === "morning";
  /** Where small flowers and fruit hang, in the gaps between the leaves. */
  const spots = [0.12, 0.34, 0.56].map((k, i) => [150 + (i % 2 ? 20 : -20), top + h * k + 4] as const);
  return (
    <svg viewBox="0 0 300 300" className={`${FRAME} max-h-[40dvh] bg-[#e3eef0] short:max-h-[74dvh]`} role="img" aria-label={`${seed.name} 화분`}>
      <rect x={28} y={18} width={244} height={206} rx={6} fill="#c4e2ec" stroke="#fff" strokeWidth={8} />
      <path d="M150 20V222M30 118H270" stroke="#fff" strokeWidth={5} />
      <circle cx={66} cy={56} r={17} fill="#ffd968" />
      <rect y={262} width={300} height={38} fill="#c79a6b" />
      {climbs && <path d={`M150 ${SOIL}V36`} stroke="#9a7a55" strokeWidth={5} strokeLinecap="round" />}
      {h > 0 && <path d={stem} stroke={sag ? "#93a05a" : "#5c9a45"} strokeWidth={stage === "sprout" ? 5 : 6} fill="none" strokeLinecap="round" />}
      {stage === "sprout" && <path d={`M150 ${top}q2-12 13-9q5 9-13 9Z`} fill="#8fbf5a" />}
      {(stage === "seedling" || stage === "leaves") && (
        <g transform={`translate(150 ${stage === "seedling" ? top : SOIL - 26})`} fill={sag ? "#a9b06a" : "#8fbf5a"}>
          <ellipse cx={-14} cy={-3} rx={15} ry={7} transform={`rotate(${sag ? -40 : 14} -4 0)`} />
          <ellipse cx={14} cy={-3} rx={15} ry={7} transform={`rotate(${sag ? 40 : -14} 4 0)`} />
        </g>
      )}
      {Array.from({ length: leaves }, (_, i) => {
        const y = SOIL - 40 - i * 26;
        const size = 0.95 - (i / Math.max(4, leaves)) * 0.35;
        return (
          <g key={i}>
            <Leaf x={150} y={y} side={1} size={size} seed={seed} sag={sag} />
            <Leaf x={150} y={y - 8} side={-1} size={size} seed={seed} sag={sag} />
          </g>
        );
      })}
      {stage === "bud" && (
        <g transform={`translate(150 ${top})`}>
          <path d="M0 6C-14 0-11-20 0-28C11-20 14 0 0 6Z" fill="#6aa04b" />
          <path d="M0-4C-5-12-4-22 0-28C4-22 5-12 0-4Z" fill={seed.id === "sunflower" ? "#f2b41f" : "#5b62c9"} />
        </g>
      )}
      {stage === "flower" &&
        (single ? (
          <>
            <g transform={`translate(150 ${top})`}>
              <Bloom seed={seed} />
            </g>
            {seed.id === "morning" && (
              <g transform={`translate(176 ${top + 56}) scale(.8)`}>
                <Bloom seed={seed} />
              </g>
            )}
          </>
        ) : (
          spots.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(1.35)`}>
              <Bloom seed={seed} />
            </g>
          ))
        ))}
      {stage === "pod" && spots.map(([x, y], i) => <path key={i} d={`M${x} ${y - 6}q${i % 2 ? 12 : -12} 22 ${i % 2 ? 4 : -4} 46`} stroke="#79ad3f" strokeWidth={10} strokeLinecap="round" fill="none" />)}
      {(stage === "green" || stage === "ripe") &&
        spots.map(([x, y], i) => (
          <g key={i} fill={stage === "ripe" ? "#d63a2a" : "#8dbb4c"}>
            <circle cx={x - 7} cy={y + 8} r={9} />
            <circle cx={x + 8} cy={y + 11} r={9} />
            <circle cx={x} cy={y + 24} r={9} />
            <path d={`M${x - 5} ${y + 1}q5-6 10 2`} stroke="#4f8f3d" strokeWidth={3} fill="none" />
          </g>
        ))}
      <path d="M108 236H192L182 282H118Z" fill="#c06a45" />
      <rect x={102} y={226} width={96} height={16} rx={4} fill="#d17c55" />
      <ellipse cx={150} cy={229} rx={42} ry={5} fill={watering || day > 0 ? "#5a3d2a" : "#7a5a41"} />
      {watering && (
        <g>
          <g transform="translate(206 58) rotate(-24)">
            <rect x={0} y={0} width={52} height={40} rx={8} fill="#3f86a8" />
            <path d="M0 26L-34 2" stroke="#3f86a8" strokeWidth={8} strokeLinecap="round" />
            <path d="M52 8q18 12 0 26" stroke="#3f86a8" strokeWidth={6} fill="none" />
          </g>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} transform={`translate(${152 + i * 5} 84)`}>
              <path d="M0 0v12" stroke="#4aa3cc" strokeWidth={3.5} strokeLinecap="round" className="lab-drop" style={{ animationDelay: `${i * -0.11}s` }} />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
