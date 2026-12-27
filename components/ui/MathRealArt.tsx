"use client";

import { yAt, type Art, type Graph } from "@/lib/mathReal";

/** Pictures for the middle and high school problems. All plain SVG, drawn from the numbers of the question. */
const INK = "#1f2a33";
const LINES = ["#9b3d86", "#0f766e"];
const TEXT = { fontSize: 13, fontWeight: 700, fill: INK } as const;
const SIZE = "mx-auto block max-h-[21dvh] w-full sm:max-h-[34dvh] short:max-h-[56dvh]";

/** 1, 2 or 5 times a power of ten, so an axis gets about `n` marks. */
function gap(max: number, n: number) {
  const raw = max / n;
  const ten = 10 ** Math.floor(Math.log10(raw));
  return ten * ([1, 2, 5, 10].find((k) => k * ten >= raw) ?? 10);
}
const marks = (max: number, n: number) => {
  const step = gap(max, n);
  return Array.from({ length: Math.floor(max / step + 1e-9) + 1 }, (_, i) => i * step);
};
const short = (n: number) => (n >= 10000 ? `${+(n / 10000).toFixed(1)}만` : String(+n.toFixed(2)));

/** `at` is where the slider stands; without it the graph is only a picture. */
export function GraphArt({ g, at, ok }: { g: Graph; at?: number; ok?: boolean }) {
  const [w, h, l, b] = [330, 206, 38, 36];
  const px = (x: number) => l + (x / g.x.max) * (w - l - 12);
  const py = (y: number) => h - b - (Math.max(0, y) / g.y.max) * (h - b - 20);
  const xs = Array.from({ length: 121 }, (_, i) => (i / 120) * g.x.max);
  // corners of a path fall between the samples, so they are added
  const all = (f: Graph["curves"][number]["f"]) => (f.kind === "path" ? f.at.map((p) => p[0]) : xs);
  const draw = (f: Graph["curves"][number]["f"]) =>
    all(f)
      .filter((x) => yAt(f, x) >= -1e-6)
      .map((x, i) => `${i ? "L" : "M"}${px(x).toFixed(1)} ${py(Math.min(yAt(f, x), g.y.max)).toFixed(1)}`)
      .join("");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={SIZE} role="img" aria-label={`${g.curves.map((k) => k.name).join(", ")} 그래프`}>
      {marks(g.y.max, 4).map((y) => (
        <g key={y}>
          <line x1={l} x2={w - 8} y1={py(y)} y2={py(y)} stroke="#d9c9dc" strokeWidth={1} />
          <text x={l - 5} y={py(y) + 4} textAnchor="end" fontSize={11} fontWeight={600} fill="#475569">
            {short(y)}
          </text>
        </g>
      ))}
      {marks(g.x.max, 6).map((x) => (
        <text key={x} x={px(x)} y={h - b + 15} textAnchor="middle" fontSize={11} fontWeight={600} fill="#475569">
          {short(x)}
        </text>
      ))}
      <text x={4} y={12} fontSize={11} fontWeight={700} fill="#475569">
        {g.y.unit}
      </text>
      <text x={w - 8} y={h - 4} textAnchor="end" fontSize={11} fontWeight={700} fill="#475569">
        {g.x.name}({g.x.unit})
      </text>
      {g.fill && <path d={`M${px(0)} ${py(0)}${draw(g.curves[0].f).replace("M", "L")}L${px(g.x.max)} ${py(0)}Z`} fill="#f0abfc" opacity={0.65} />}
      <path d={`M${l} 18V${h - b}H${w - 8}`} fill="none" stroke={INK} strokeWidth={2} />
      {g.curves.map((k, i) => (
        <path key={k.name} d={draw(k.f)} fill="none" stroke={LINES[i]} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {at !== undefined && (
        <>
          <line x1={px(at)} x2={px(at)} y1={18} y2={h - b} stroke={ok ? "#047857" : INK} strokeWidth={2} strokeDasharray="5 4" />
          {g.curves.map((k, i) => (
            <circle key={k.name} cx={px(at)} cy={py(yAt(k.f, at))} r={6.5} fill={ok ? "#047857" : LINES[i]} stroke="#fff" strokeWidth={2.5} />
          ))}
        </>
      )}
    </svg>
  );
}

function Triangle({ a }: { a: Extract<Art, { kind: "triangle" }> }) {
  const k = Math.min(210 / a.w, 120 / a.h);
  const [bw, bh] = [a.w * k, a.h * k];
  const [x0, x1, y1] = [150 - bw / 2, 150 + bw / 2, 145];
  const y0 = y1 - bh;
  return (
    <svg viewBox="0 0 310 172" className={SIZE} role="img" aria-label="직각삼각형 그림">
      <path d={`M${x0} ${y1}H${x1}V${y0}Z`} fill="#fae8ff" stroke={LINES[0]} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M${x1 - 12} ${y1}v-12h12`} fill="none" stroke={LINES[0]} strokeWidth={2} />
      {a.angle && (
        <text x={x0 + 34} y={y1 - 6} {...TEXT} fontSize={12}>
          {a.angle}
        </text>
      )}
      <text x={150} y={y1 + 19} textAnchor="middle" {...TEXT}>
        {a.base}
      </text>
      <text x={x1 + 7} y={(y0 + y1) / 2 + 5} {...TEXT}>
        {a.side}
      </text>
      <text x={150 - 8} y={(y0 + y1) / 2 - 9} textAnchor="end" {...TEXT}>
        {a.slope}
      </text>
    </svg>
  );
}

function Shadows({ items }: Extract<Art, { kind: "shadows" }>) {
  const [small, big] = items;
  const k = Math.min(118 / big.h, 205 / (big.s + small.s));
  const ground = 146;
  const post = (it: typeof small, x: number, wide: number) => (
    <g key={x}>
      <path d={`M${x} ${ground}V${ground - it.h * k}L${x + it.s * k} ${ground}Z`} fill="#fef3c7" stroke="#d97706" strokeWidth={1.5} strokeDasharray="4 3" />
      <line x1={x} x2={x + it.s * k} y1={ground} y2={ground} stroke="#64748b" strokeWidth={6} />
      <line x1={x} x2={x} y1={ground} y2={ground - it.h * k} stroke={LINES[0]} strokeWidth={wide} />
      <text x={x - 7} y={ground - (it.h * k) / 2 + 5} textAnchor="end" {...TEXT}>
        {it.hText}
      </text>
      <text x={x + (it.s * k) / 2} y={ground + 19} textAnchor="middle" {...TEXT}>
        {it.sText}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 310 172" className={SIZE} role="img" aria-label="막대와 그림자 그림">
      <circle cx={16} cy={18} r={10} fill="#f59e0b" />
      {post(small, 34, 4)}
      {post(big, 34 + small.s * k + 44, 8)}
    </svg>
  );
}

function Slice({ deg, r }: Extract<Art, { kind: "slice" }>) {
  const end = (d: number, len = 68) => `${80 + Math.sin((d * Math.PI) / 180) * len} ${80 - Math.cos((d * Math.PI) / 180) * len}`;
  return (
    <svg viewBox="0 0 240 160" className={SIZE} role="img" aria-label={`중심각 ${deg}도, 반지름 ${r}인 피자 조각`}>
      <circle cx={80} cy={80} r={68} fill="#fff" stroke="#d6b48a" strokeWidth={2} strokeDasharray="5 4" />
      <path d={`M80 80L${end(0)}A68 68 0 0 1 ${end(deg)}Z`} fill="#fcd34d" stroke="#b45309" strokeWidth={5} strokeLinejoin="round" />
      {[0.35, 0.7].map((f) => (
        <circle key={f} cx={+end(deg * f, 44).split(" ")[0]} cy={+end(deg * f, 44).split(" ")[1]} r={6} fill="#dc2626" />
      ))}
      <text x={160} y={62} {...TEXT}>
        반지름 {r}
      </text>
      <text x={160} y={86} {...TEXT}>
        중심각 {deg}°
      </text>
    </svg>
  );
}

function Tank({ r, h, tall }: Extract<Art, { kind: "tank" }>) {
  const w = Math.min(48, 104 / tall);
  const high = w * tall;
  const [top, bottom] = [80 - high / 2, 80 + high / 2];
  return (
    <svg viewBox="0 0 240 160" className={SIZE} role="img" aria-label={`반지름 ${r}, 높이 ${h}인 원기둥`}>
      <path d={`M${100 - w} ${top}V${bottom}A${w} ${w / 4} 0 0 0 ${100 + w} ${bottom}V${top}`} fill="#7dd3fc" stroke="#0369a1" strokeWidth={3} />
      <ellipse cx={100} cy={top} rx={w} ry={w / 4} fill="#e0f2fe" stroke="#0369a1" strokeWidth={3} />
      <line x1={100} x2={100 + w} y1={top} y2={top} stroke={INK} strokeWidth={2} />
      <text x={108 + w} y={top + 5} {...TEXT}>
        반지름 {r}
      </text>
      <text x={108 + w} y={(top + bottom) / 2 + 8} {...TEXT}>
        높이 {h}
      </text>
    </svg>
  );
}

function Bars({ bars, unit }: Extract<Art, { kind: "bars" }>) {
  const max = Math.max(...bars.map((x) => x.n));
  return (
    <svg viewBox="0 0 310 166" className={SIZE} role="img" aria-label={bars.map((x) => `${x.name} ${x.n}${unit}`).join(", ")}>
      {bars.map((x, i) => {
        const tall = (x.n / max) * 112;
        return (
          <g key={x.name}>
            <rect x={14 + i * 59} y={140 - tall} width={44} height={tall} rx={5} fill={LINES[0]} />
            <text x={36 + i * 59} y={134 - tall} textAnchor="middle" {...TEXT}>
              {x.n}
            </text>
            <text x={36 + i * 59} y={158} textAnchor="middle" {...TEXT}>
              {x.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Boxes({ rows, unit, from, to }: Extract<Art, { kind: "boxes" }>) {
  const px = (v: number) => 16 + ((v - from) / (to - from)) * 288;
  const step = gap(to - from, 6);
  const ticks = Array.from({ length: Math.floor(to / step) - Math.ceil(from / step) + 1 }, (_, i) => (Math.ceil(from / step) + i) * step);
  const end = rows.length * 62;
  return (
    <svg viewBox={`0 0 320 ${end + 26}`} className={SIZE} role="img" aria-label={rows.map((x) => `${x.name}: 가장 작은 값 ${x.five[0]}, 제1사분위수 ${x.five[1]}, 중앙값 ${x.five[2]}, 제3사분위수 ${x.five[3]}, 가장 큰 값 ${x.five[4]}`).join(". ")}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={px(t)} x2={px(t)} y1={4} y2={end + 4} stroke="#d9c9dc" />
          <text x={px(t)} y={end + 20} textAnchor="middle" fontSize={11} fontWeight={600} fill="#475569">
            {t}
            {t === ticks.at(-1) ? unit : ""}
          </text>
        </g>
      ))}
      {rows.map(({ name, five: [lo, q1, mid, q3, hi] }, i) => {
        const y = i * 62 + 40;
        return (
          <g key={name}>
            <text x={16} y={y - 23} {...TEXT}>
              {name}
            </text>
            <path d={`M${px(lo)} ${y}H${px(q1)}M${px(q3)} ${y}H${px(hi)}M${px(lo)} ${y - 7}v14M${px(hi)} ${y - 7}v14`} stroke={INK} strokeWidth={2.5} />
            <rect x={px(q1)} y={y - 14} width={px(q3) - px(q1)} height={28} rx={3} fill={i ? "#99f6e4" : "#f0abfc"} stroke={LINES[i]} strokeWidth={2.5} />
            <line x1={px(mid)} x2={px(mid)} y1={y - 14} y2={y + 14} stroke={INK} strokeWidth={3.5} />
          </g>
        );
      })}
    </svg>
  );
}

const GROUPS = ["#9b3d86", "#fbbf24", "#0f766e", "#dbe2ea"];
/** One dot for each of the thousand. */
function Crowd({ groups }: Extract<Art, { kind: "crowd" }>) {
  const starts = groups.map((_, i) => groups.slice(0, i).reduce((sum, g) => sum + g.n, 0));
  return (
    <figure>
      <svg viewBox="0 0 302 122" className="mx-auto block max-h-[18dvh] w-full sm:max-h-[26dvh] short:max-h-[40dvh]" role="img" aria-label={groups.map((g) => `${g.name} ${g.n}`).join(", ")}>
        {groups.map((g, i) => (
          <path
            key={g.name}
            d={Array.from({ length: g.n }, (_, k) => starts[i] + k)
              .map((k) => `M${4 + Math.floor(k / 20) * 6} ${4 + (k % 20) * 6}h.01`)
              .join("")}
            stroke={GROUPS[i]}
            strokeWidth={4.8}
            strokeLinecap="round"
          />
        ))}
      </svg>
      <figcaption className="mt-1.5 flex flex-wrap justify-center gap-x-3 gap-y-0.5 text-[13px] font-semibold text-slate-700">
        {groups.map((g, i) =>
          g.n ? (
            <span key={g.name} className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full" style={{ background: GROUPS[i] }} /> {g.name}
            </span>
          ) : null,
        )}
      </figcaption>
    </figure>
  );
}

function Bell({ mean, sd, from, to }: Extract<Art, { kind: "bell" }>) {
  const px = (z: number) => 160 + z * 44;
  const py = (z: number) => 122 - Math.exp((-z * z) / 2) * 104;
  const line = (a: number, b: number) => Array.from({ length: 61 }, (_, i) => a + ((b - a) * i) / 60).map((z) => `L${px(z).toFixed(1)} ${py(z).toFixed(1)}`).join("");
  const [a, b] = [Math.max(from, -3.4), Math.min(to, 3.4)];
  return (
    <svg viewBox="0 0 320 146" className={SIZE} role="img" aria-label="정규분포 곡선">
      <path d={`M${px(a)} 122${line(a, b)}L${px(b)} 122Z`} fill="#f0abfc" />
      <path d={`M${line(-3.4, 3.4).slice(1)}`} fill="none" stroke={LINES[0]} strokeWidth={3} />
      <line x1={8} x2={312} y1={122} y2={122} stroke={INK} strokeWidth={2} />
      {[-2, -1, 0, 1, 2].map((z) => (
        <g key={z}>
          <line x1={px(z)} x2={px(z)} y1={py(z)} y2={122} stroke={z ? "#94a3b8" : INK} strokeDasharray={z ? "4 3" : undefined} strokeWidth={1.5} />
          <text x={px(z)} y={139} textAnchor="middle" {...TEXT}>
            {mean + z * sd}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function RealArt({ art, at, ok }: { art: Art; at?: number; ok?: boolean }) {
  switch (art.kind) {
    case "graph":
      return <GraphArt g={art} at={at} ok={ok} />;
    case "triangle":
      return <Triangle a={art} />;
    case "shadows":
      return <Shadows {...art} />;
    case "slice":
      return <Slice {...art} />;
    case "tank":
      return <Tank {...art} />;
    case "bars":
      return <Bars {...art} />;
    case "boxes":
      return <Boxes {...art} />;
    case "crowd":
      return <Crowd {...art} />;
    case "bell":
      return <Bell {...art} />;
  }
}
