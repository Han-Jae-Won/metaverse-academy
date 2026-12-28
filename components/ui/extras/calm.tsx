"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { PATHS, endingsOf, pathStars, type Path } from "@/lib/extras/paths";
import { good, tock } from "../cookParts";
import { Button } from "../Modal";

/** An activity that is not made of questions. It calls `finish` with its stars. */
export type OwnProps = { finish: (stars: number) => void };

/* ---------- raked sand ---------- */

const W = 640;
const H = 420;
const STONES: [x: number, y: number, r: number][] = [
  [170, 150, 34],
  [455, 270, 46],
  [380, 105, 20],
];
const TEETH = [-20, -10, 0, 10, 20];

function smooth(g: CanvasRenderingContext2D) {
  g.fillStyle = "#e9dcc0";
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = i % 2 ? "rgba(150,122,80,.16)" : "rgba(255,255,255,.35)";
    g.fillRect(Math.random() * W, Math.random() * H, 1.6, 1.6);
  }
}
function stones(g: CanvasRenderingContext2D) {
  for (const [x, y, r] of STONES) {
    g.fillStyle = "rgba(90,70,40,.25)";
    g.beginPath();
    g.ellipse(x + 5, y + r * 0.55, r * 1.05, r * 0.5, 0, 0, 7);
    g.fill();
    const shade = g.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.1, x, y, r * 1.1);
    shade.addColorStop(0, "#a4aaa6");
    shade.addColorStop(1, "#565e5c");
    g.fillStyle = shade;
    g.beginPath();
    g.ellipse(x, y, r, r * 0.78, 0.2, 0, 7);
    g.fill();
  }
}
/** Five grooves side by side, each a dark line with a light edge. */
function rake(g: CanvasRenderingContext2D, [ax, ay]: number[], [bx, by]: number[]) {
  const d = Math.hypot(bx - ax, by - ay) || 1;
  const [nx, ny] = [-(by - ay) / d, (bx - ax) / d];
  // wipe the old grooves under the rake first, but not the ones just drawn behind it
  g.lineCap = "butt";
  g.strokeStyle = "#e9dcc0";
  g.lineWidth = 50;
  g.beginPath();
  g.moveTo(ax, ay);
  g.lineTo(bx, by);
  g.stroke();
  g.lineCap = "round";
  for (const t of TEETH) {
    for (const [off, color, width] of [[0, "#b99f72", 3.4], [2.4, "#fbf4e2", 2]] as const) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(ax + nx * (t + off), ay + ny * (t + off));
      g.lineTo(bx + nx * (t + off), by + ny * (t + off));
      g.stroke();
    }
  }
}

export function SandOwn({ finish }: OwnProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const from = useRef<number[] | null>(null);
  const timer = useRef(0);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    const g = canvas.current!.getContext("2d")!;
    smooth(g);
    stones(g);
    return () => cancelAnimationFrame(timer.current);
  }, []);
  const at = (e: PointerEvent<HTMLCanvasElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H];
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!from.current) return;
    const to = at(e);
    if (Math.hypot(to[0] - from.current[0], to[1] - from.current[1]) < 7) return;
    const g = e.currentTarget.getContext("2d")!;
    rake(g, from.current, to);
    stones(g);
    from.current = to;
  };
  /** Rings round every stone, drawn slowly. */
  const rings = () => {
    cancelAnimationFrame(timer.current);
    const g = canvas.current!.getContext("2d")!;
    let step = 0;
    const draw = () => {
      for (let k = 0; k < 2 && step < STONES.length * 64; k++, step++) {
        const [x, y, r] = STONES[Math.floor(step / 64)];
        const p = (i: number) => [x + Math.cos((i / 64) * Math.PI * 2) * (r + 30), y + Math.sin((i / 64) * Math.PI * 2) * (r * 0.8 + 30)];
        rake(g, p(step % 64), p((step % 64) + 1));
      }
      stones(g);
      if (step < STONES.length * 64) timer.current = requestAnimationFrame(draw);
    };
    draw();
  };
  return (
    <>
      <canvas
        ref={canvas}
        width={W}
        height={H}
        aria-label="모래 정원"
        className="block w-full cursor-grab touch-none rounded-2xl shadow-inner short:mx-auto short:h-[52dvh] short:w-auto"
        onPointerDown={(e) => {
          cancelAnimationFrame(timer.current);
          e.currentTarget.setPointerCapture(e.pointerId);
          from.current = at(e);
          setTouched(true);
        }}
        onPointerMove={move}
        onPointerUp={() => (from.current = null)}
        onPointerCancel={() => (from.current = null)}
      />
      <p className="mt-3 break-keep text-slate-700">잘 그리지 않아도 괜찮아요. 숨을 내쉬면서 천천히 한 줄, 들이쉬면서 잠깐 멈춰 보세요.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button
          variant="ghost"
          onClick={() => {
            cancelAnimationFrame(timer.current);
            const g = canvas.current!.getContext("2d")!;
            smooth(g);
            stones(g);
          }}
        >
          모래 고르기
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setTouched(true);
            rings();
          }}
        >
          돌 둘레에 물결
        </Button>
      </div>
      <Button className="mt-2 min-h-14 w-full text-lg" disabled={!touched} onClick={() => finish(0)}>
        마치기
      </Button>
    </>
  );
}

/* ---------- letting a thought go ---------- */

/** What is written stays in this component only. It is never saved or sent. */
export function LetGoOwn({ finish }: OwnProps) {
  const [text, setText] = useState("");
  const [leaf, setLeaf] = useState<string | null>(null);
  const [gone, setGone] = useState(0);
  return (
    <>
      <div className="relative h-44 overflow-hidden rounded-2xl bg-gradient-to-b from-sky-200 to-teal-600 short:h-28" aria-live="polite">
        {[22, 48, 74].map((top, i) => (
          <span key={top} aria-hidden className="extra-stream absolute h-0.5 w-24 rounded-full bg-white/50" style={{ top: `${top}%`, animationDelay: `${-i * 2.3}s` }} />
        ))}
        {leaf !== null ? (
          <div
            key={gone}
            className="extra-leaf absolute left-0 top-[34%] max-w-[70%] rounded-[2.5rem_0.4rem] bg-emerald-800 px-5 py-3 font-semibold text-white shadow-lg"
            onAnimationEnd={() => {
              setLeaf(null);
              setGone((n) => n + 1);
            }}
          >
            {leaf}
          </div>
        ) : (
          <p className="absolute inset-x-4 top-1/2 -translate-y-1/2 break-keep text-center font-semibold text-slate-900">{gone ? "나뭇잎이 멀리 떠내려갔어요. 숨을 한 번 길게 내쉬어 보세요." : "나뭇잎에 적어 물 위에 띄워 볼까요?"}</p>
        )}
      </div>
      <label className="mt-3 block text-sm font-semibold text-slate-700" htmlFor="letgo">
        떠나보내고 싶은 생각
      </label>
      <input id="letgo" value={text} maxLength={40} autoComplete="off" onChange={(e) => setText(e.target.value)} placeholder="예: 내일 발표가 걱정돼요" className="mt-1 min-h-12 w-full rounded-xl border border-slate-300 px-4 text-base text-ink" />
      <p className="mt-2 break-keep text-sm text-slate-600">적은 글은 저장하거나 보내지 않아요. 창을 닫으면 사라져요.</p>
      <Button
        className="mt-2 min-h-14 w-full text-lg"
        disabled={!text.trim() || leaf !== null}
        onClick={() => {
          tock(392);
          setLeaf(text.trim());
          setText("");
        }}
      >
        나뭇잎 띄우기
      </Button>
      <Button variant="ghost" className="mt-2 w-full" disabled={!gone} onClick={() => finish(0)}>
        마치기
      </Button>
      <p className="mt-3 break-keep rounded-xl bg-slate-100 px-4 py-3 text-sm leading-relaxed text-slate-700">
        흘려보내도 자꾸 돌아오는 힘든 마음은 믿을 만한 사람에게 이야기해 보세요. 전화로 이야기할 곳도 늘 열려 있어요: 청소년상담{" "}
        <a href="tel:1388" className="font-bold text-ink underline">
          1388
        </a>
        , 자살예방상담{" "}
        <a href="tel:109" className="font-bold text-ink underline">
          109
        </a>
      </p>
    </>
  );
}

/* ---------- a story with forks ---------- */

export function ForkOwn({ finish }: OwnProps) {
  const [path, setPath] = useState<Path | null>(null);
  const [at, setAt] = useState("start");
  const [found, setFound] = useState<string[]>([]);
  if (!path)
    return (
      <div className="grid gap-2">
        {PATHS.map((p) => (
          <button key={p.id} onClick={() => setPath(p)} className="flex min-h-20 items-center gap-3.5 rounded-2xl bg-slate-100 px-4 py-3 text-left hover:bg-slate-200">
            <span className="text-3xl">{p.emoji}</span>
            <span>
              <span className="block text-[17px] font-bold text-ink">{p.title}</span>
              <span className="block break-keep text-sm text-slate-600">
                {p.line} 결말 {endingsOf(p)}가지
              </span>
            </span>
          </button>
        ))}
      </div>
    );
  const page = path.pages[at];
  const go = (to: string) => {
    const end = path.pages[to].end;
    if (end && !found.includes(end)) setFound([...found, end]);
    if (end) good();
    else tock();
    setAt(to);
  };
  return (
    <>
      <div className="flex justify-between gap-2 text-sm font-semibold text-slate-600">
        <span>
          {path.emoji} {path.title}
        </span>
        <span className="shrink-0">
          결말 {found.length}/{endingsOf(path)}
        </span>
      </div>
      <article key={at} className="rise mt-2 rounded-2xl bg-amber-50 px-5 py-4" aria-live="polite">
        {page.end && <h3 className="mb-1 text-lg font-bold text-ink">결말: {page.end}</h3>}
        <p className="break-keep text-[17px] leading-[1.85] text-slate-900">{page.text}</p>
      </article>
      <div className="mt-3 grid gap-2">
        {page.go?.map((g) => (
          <button key={g.to} onClick={() => go(g.to)} className="min-h-14 break-keep rounded-xl bg-slate-100 px-4 py-2 text-left font-semibold text-ink hover:bg-slate-200">
            {g.text}
          </button>
        ))}
        {page.end && (
          <>
            {found.length < endingsOf(path) && (
              <Button variant={found.length < 3 ? "primary" : "ghost"} className="min-h-14 text-lg" onClick={() => setAt("start")}>
                다른 길로 다시 가 보기
              </Button>
            )}
            <Button variant={found.length < 3 && found.length < endingsOf(path) ? "ghost" : "primary"} className="min-h-14" onClick={() => finish(pathStars(found.length))}>
              여기서 마치기 (별 {pathStars(found.length)}개)
            </Button>
          </>
        )}
      </div>
    </>
  );
}
