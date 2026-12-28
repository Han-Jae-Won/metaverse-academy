"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { AI_MISSIONS } from "@/lib/aiLessons";
import { useAiNotes } from "@/lib/aiNotes";
import { ROBOT_PARTS, ROBOT_SLOTS, ROBOT_TONES, wearing, type RobotSlot, type RobotStyle } from "@/lib/myRobot";
import { click } from "./AiParts";
import { Modal } from "./Modal";
import { PICKED, PickedMark } from "./Picked";

const DARK = "#1d2b31";
const LIGHT = "#9fe6ff";
const star = (x: number, y: number, r: number) => Array.from({ length: 10 }, (_, i) => [x + Math.sin((i * Math.PI) / 5) * (i % 2 ? r * 0.45 : r), y - Math.cos((i * Math.PI) / 5) * (i % 2 ? r * 0.45 : r)].join(",")).join(" ");

const HEADS: Record<string, React.ReactNode> = {
  antenna: <><path d="M100 42V22" stroke="#46545c" strokeWidth="4" /><circle cx="100" cy="17" r="7" fill={LIGHT} stroke="#46545c" strokeWidth="1.5" /></>,
  sprout: <><path d="M100 42V24" stroke="#3d8a55" strokeWidth="4" /><ellipse cx="88" cy="20" rx="13" ry="7" fill="#62b26f" transform="rotate(22 88 20)" /><ellipse cx="112" cy="20" rx="13" ry="7" fill="#62b26f" transform="rotate(-22 112 20)" /></>,
  fan: <><path d="M100 42V22" stroke="#46545c" strokeWidth="4" /><ellipse cx="82" cy="20" rx="19" ry="5" fill="#d9772b" /><ellipse cx="118" cy="20" rx="19" ry="5" fill="#e9b93c" /><circle cx="100" cy="20" r="4" fill="#46545c" /></>,
  grad: <><path d="M74 34h52v10H74z" fill="#25323a" /><path d="M100 10l46 15-46 15-46-15z" fill="#33444e" /><path d="M138 26v18" stroke="#e9b93c" strokeWidth="3" /><circle cx="138" cy="46" r="4" fill="#e9b93c" /></>,
  crown: <path d="M70 42V16l15 12 15-18 15 18 15-12v26z" fill="#e9b93c" stroke="#b98a1f" strokeWidth="2" strokeLinejoin="round" />,
};
const DOT = (x: number) => <circle cx={x} cy="72" r="8" fill={LIGHT} />;
const ARC = (x: number) => <path d={`M${x - 9} 76q9 -14 18 0`} fill="none" stroke={LIGHT} strokeWidth="5" strokeLinecap="round" />;
const EYES: Record<string, React.ReactNode> = {
  round: <>{DOT(80)}{DOT(120)}</>,
  smile: <>{ARC(80)}{ARC(120)}</>,
  wink: <>{DOT(80)}<path d="M111 72h18" stroke={LIGHT} strokeWidth="5" strokeLinecap="round" /></>,
  star: <><polygon points={star(80, 72, 12)} fill={LIGHT} /><polygon points={star(120, 72, 12)} fill={LIGHT} /></>,
};
const NET: [number, number][][] = [[[80, 141], [80, 157]], [[100, 135], [100, 149], [100, 163]], [[120, 149]]];
const CHESTS: Record<string, React.ReactNode> = {
  net: (
    <g stroke={LIGHT} fill={LIGHT}>
      {NET.flatMap((l, i) => l.flatMap(([x, y]) => (NET[i + 1] ?? []).map(([a, b]) => <path key={`${x}${y}${a}${b}`} d={`M${x} ${y}L${a} ${b}`} />)))}
      {NET.flat().map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="3" />)}
    </g>
  ),
  heart: <path d="M100 163c-26-16-20-30-10-30 6 0 10 6 10 6s4-6 10-6c10 0 16 14-10 30z" fill={LIGHT} />,
  bolt: <path d="M106 131l-20 21h12l-5 14 21-21h-12z" fill={LIGHT} />,
  bars: <path d="M78 156v-8M89 160v-18M100 163v-28M111 158v-15M122 155v-7" stroke={LIGHT} strokeWidth="6" strokeLinecap="round" />,
};

/** The same robot as in the plaza, drawn flat. */
function RobotFace({ style }: { style: RobotStyle }) {
  const tone = ROBOT_TONES[style.color];
  return (
    <svg viewBox="30 0 140 200" className="h-52 w-auto short:h-44" role="img" aria-label="내 로봇">
      {HEADS[style.head]}
      <rect x="44" y="40" width="112" height="66" rx="32" fill="#eef1f0" stroke="#cfd6d6" />
      <rect x="37" y="60" width="11" height="26" rx="4" fill={tone} />
      <rect x="152" y="60" width="11" height="26" rx="4" fill={tone} />
      <rect x="58" y="50" width="84" height="46" rx="22" fill={DARK} />
      {EYES[style.eyes]}
      <path d="M91 84q9 8 18 0" fill="none" stroke={LIGHT} strokeWidth="3" strokeLinecap="round" />
      <rect x="90" y="105" width="20" height="10" fill="#46545c" />
      <rect x="56" y="114" width="88" height="76" rx="34" fill="#eef1f0" stroke="#cfd6d6" />
      <rect x="68" y="128" width="64" height="42" rx="8" fill={DARK} />
      {CHESTS[style.chest]}
      <path d="M61 176h78" stroke={tone} strokeWidth="6" />
      <rect x="40" y="122" width="13" height="50" rx="6.5" fill="#eef1f0" stroke="#cfd6d6" />
      <rect x="147" y="122" width="13" height="50" rx="6.5" fill="#eef1f0" stroke="#cfd6d6" />
    </svg>
  );
}

/** Dress the big robot of the plaza. Every finished activity opens more parts. */
export function RobotPanel() {
  const [slot, setSlot] = useState<RobotSlot>("color");
  const done = useAiNotes((s) => s.done.length);
  const saved = useAiNotes((s) => s.robot);
  const style = wearing(saved, done);
  return (
    <Modal title="내 로봇 꾸미기">
      <div className="sm:flex sm:items-center sm:gap-6">
        <div className="flex shrink-0 justify-center rounded-3xl bg-sky-50 px-6 py-3">
          <RobotFace style={style} />
        </div>
        <div className="min-w-0 flex-1">
          <div role="tablist" className="mt-3 flex gap-1.5 sm:mt-0">
            {ROBOT_SLOTS.map((s) => (
              <button key={s} role="tab" data-slot={s} aria-selected={slot === s} onClick={() => setSlot(s)} className={`min-h-11 flex-1 whitespace-nowrap rounded-full px-2 text-sm font-semibold ${slot === s ? "bg-ink text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                {ROBOT_PARTS[s].name}
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {ROBOT_PARTS[slot].parts.map((p) => {
              const open = p.need <= done;
              const on = style[slot] === p.id;
              return (
                <button
                  key={p.id}
                  data-part={p.id}
                  disabled={!open}
                  aria-pressed={on}
                  onClick={() => {
                    click();
                    useAiNotes.getState().dress({ [slot]: p.id });
                  }}
                  className={`relative flex min-h-14 items-center gap-2 rounded-2xl border-2 px-3 py-1.5 text-left font-semibold ${on ? PICKED : open ? "border-slate-200 text-ink hover:border-slate-300" : "border-slate-100 bg-slate-50 text-slate-500"}`}
                >
                  {on && <PickedMark />}
                  {slot === "color" && <span className="h-5 w-5 shrink-0 rounded-full" style={{ background: ROBOT_TONES[p.id], opacity: open ? 1 : 0.4 }} />}
                  <span className="min-w-0 break-keep leading-tight">
                    {p.name}
                    {!open && (
                      <span className="mt-0.5 flex items-center gap-1 text-xs">
                        <Lock size={12} /> 활동 {p.need}가지
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 break-keep text-sm text-slate-600">
            고른 모습은 광장에 선 로봇에 바로 나타나요. AI관 활동을 마칠 때마다 부품이 열려요. 지금까지 {AI_MISSIONS.length}가지 중 {done}가지를 마쳤어요.
          </p>
        </div>
      </div>
    </Modal>
  );
}
