"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { ECON_GAMES, starsAll, useEcon } from "@/lib/econ";
import { AWNINGS, SHOP_PARTS, SHOP_SLOTS, nextPart, shopWith, type ShopSlot, type ShopStyle } from "@/lib/myShop";
import { josa } from "@/lib/cookRecipes";
import { useStore } from "@/lib/store";
import { tock } from "./cookParts";
import { Button, Modal } from "./Modal";
import { PICKED, PickedMark } from "./Picked";

const star = (x: number, y: number, r: number) => Array.from({ length: 10 }, (_, i) => [x + Math.sin((i * Math.PI) / 5) * (i % 2 ? r * 0.45 : r), y - Math.cos((i * Math.PI) / 5) * (i % 2 ? r * 0.45 : r)].map((n) => n.toFixed(1)).join()).join(" ");
const SIGNS: Record<string, React.ReactNode> = {
  lemon: <ellipse cx="130" cy="134" rx="17" ry="12" fill="#f5cf2e" />,
  star: <polygon points={star(130, 135, 16)} fill="#e8a92f" />,
  heart: <path d="M130 149c-24-14-19-28-9-28 6 0 9 6 9 6s3-6 9-6c10 0 15 14-9 28z" fill="#d8576f" />,
  coin: (
    <>
      <circle cx="130" cy="134" r="15" fill="#c48f1a" />
      <circle cx="130" cy="134" r="11" fill="#f6d365" />
    </>
  ),
};
const SIDES: Record<string, React.ReactNode> = {
  none: null,
  pots: [22, 44].map((x) => (
    <g key={x}>
      <path d={`M${x - 9} 162h18l-3 18h-12z`} fill="#b5653f" />
      <path d={`M${x} 162v-16`} stroke="#4f9440" strokeWidth="3" />
      <circle cx={x} cy="142" r="9" fill={x === 22 ? "#d8576f" : "#e8a92f"} />
      <circle cx={x} cy="142" r="3.5" fill="#fffaf0" />
    </g>
  )),
  table: (
    <>
      <path d="M33 150v30M20 180h26" stroke="#7c5433" strokeWidth="4" strokeLinecap="round" />
      <rect x="10" y="146" width="46" height="5" rx="2.5" fill="#a9774a" />
      <path d="M33 146v-42" stroke="#f4efe2" strokeWidth="3" />
      <path d="M8 106q25-26 50 0z" fill="#e2574c" />
      <path d="M22 106q11-26 22 0z" fill="#fbf8f1" />
    </>
  ),
  dog: (
    <>
      <ellipse cx="34" cy="165" rx="17" ry="12" fill="#c98a4b" />
      <path d="M22 172v9M46 172v9" stroke="#c98a4b" strokeWidth="6" strokeLinecap="round" />
      <circle cx="47" cy="149" r="11" fill="#c98a4b" />
      <ellipse cx="38" cy="149" rx="4" ry="8" fill="#8a5a2c" />
      <circle cx="50" cy="146" r="1.8" fill="#2a1a1e" />
      <circle cx="58" cy="150" r="2.4" fill="#2a1a1e" />
    </>
  ),
  snowman: (
    <>
      <circle cx="33" cy="165" r="16" fill="#f0a03a" />
      <circle cx="33" cy="143" r="11.5" fill="#f5cf2e" />
      <circle cx="33" cy="126" r="8.5" fill="#d8576f" />
      <path d="M33 118q3-8 9-8" stroke="#4f9440" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
};
const TONES = ["#d8576f", "#5a9fd4", "#e8a92f", "#5fb59a", "#a874c4"];
const LIGHTS: Record<string, React.ReactNode> = {
  none: null,
  flags: (
    <>
      <path d="M66 82q64 22 128 0" stroke="#7c5433" strokeWidth="1.5" fill="none" />
      {[76, 100, 124, 148, 172].map((x, i) => (
        <path key={x} d={`M${x} ${85 + (i === 2 ? 7 : i % 4 ? 5.5 : 1)}h14l-7 13z`} fill={TONES[i]} />
      ))}
    </>
  ),
  bulbs: [70, 90, 110, 130, 150, 170, 190].map((x) => <circle key={x} cx={x} cy="86" r="4.5" fill="#ffd970" stroke="#c98a2a" strokeWidth="1" />),
  balloons: [
    [196, 34, 0],
    [214, 44, 1],
    [203, 56, 2],
  ].map(([x, y, i]) => (
    <g key={i}>
      <path d={`M${x} ${y + 12}L194 100`} stroke="#8a949c" strokeWidth="1.2" />
      <ellipse cx={x} cy={y} rx="10" ry="12.5" fill={TONES[i]} />
    </g>
  )),
};

/** The same cart as in the plaza, drawn flat. */
function Cart({ style }: { style: ShopStyle }) {
  const tone = AWNINGS[style.awning];
  return (
    <svg viewBox="0 0 230 196" role="img" aria-label="내 가게" className="mx-auto block w-full max-w-64 short:max-w-52">
      <ellipse cx="118" cy="183" rx="110" ry="9" fill="#dfe9d2" />
      <path d="M74 70v46M186 70v46" stroke="#e4dcc6" strokeWidth="5" />
      <rect x="70" y="112" width="120" height="48" rx="4" fill="#a9774a" />
      <rect x="64" y="106" width="132" height="8" rx="3" fill="#7c5433" />
      <rect x="92" y="118" width="76" height="33" rx="3" fill="#fdf6d8" />
      {SIGNS[style.sign]}
      {[88, 172].map((x) => (
        <circle key={x} cx={x} cy="168" r="13" fill="none" stroke="#3f4a44" strokeWidth="5" />
      ))}
      <path d="M82 84h16l-2 22h-12z" fill="#f7e06a" />
      {[112, 126].map((x) => (
        <path key={x} d={`M${x} 94h9l-1.500 12h-6z`} fill="#cfe3e6" />
      ))}
      {[160, 173, 166].map((x, i) => (
        <ellipse key={x} cx={x} cy={i === 2 ? 93 : 101} rx="7" ry="5" fill="#f5cf2e" />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M${66 + i * 16} 54h16v18a8 8 0 0 1-16 0z`} fill={i % 2 ? "#fbf8f1" : tone} stroke="#00000014" />
      ))}
      {LIGHTS[style.lights]}
      {SIDES[style.side]}
    </svg>
  );
}

export function MyShopPanel() {
  const [slot, setSlot] = useState<ShopSlot>("awning");
  const stars = useEcon(starsAll);
  const saved = useEcon((s) => s.shop);
  const style = shopWith(saved, stars);
  const next = nextPart(stars);
  return (
    <Modal title="내 가게 꾸미기">
      <div className="short:grid short:grid-cols-[38%_1fr] short:items-center short:gap-x-5">
        <Cart style={style} />
        <div>
          <div role="tablist" className="mt-3 grid grid-cols-4 rounded-xl bg-slate-100 p-1 short:mt-0">
            {SHOP_SLOTS.map((id) => (
              <button key={id} role="tab" data-slot={id} aria-selected={slot === id} onClick={() => setSlot(id)} className={`min-h-11 whitespace-nowrap rounded-lg text-[15px] font-semibold transition ${slot === id ? "bg-white text-ink shadow-sm" : "text-slate-600 hover:text-ink"}`}>
                {SHOP_PARTS[id].name}
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {SHOP_PARTS[slot].parts.map((p) => {
              const open = p.need <= stars;
              const on = style[slot] === p.id;
              return (
                <button
                  key={p.id}
                  data-part={p.id}
                  disabled={!open}
                  aria-pressed={on}
                  onClick={() => {
                    tock(560);
                    useEcon.getState().dress(slot, p.id);
                  }}
                  className={`relative flex min-h-14 items-center gap-2 rounded-xl border-2 px-3 text-left font-semibold ${on ? PICKED : open ? "border-slate-200 text-ink hover:border-slate-300" : "border-slate-100 bg-slate-50 text-slate-500"}`}
                >
                  {on && <PickedMark />}
                  {slot === "awning" && <span className="h-5 w-5 shrink-0 rounded-full" style={{ background: AWNINGS[p.id], opacity: open ? 1 : 0.4 }} />}
                  <span className="min-w-0 break-keep leading-tight">
                    {p.name}
                    {!open && (
                      <span className="mt-0.5 flex items-center gap-1 text-xs">
                        <Lock size={12} /> 별 {p.need}개
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 break-keep text-sm text-slate-600">
            고른 모습은 광장의 레몬 수레에 바로 나타나요. 경제관 놀이 {ECON_GAMES.length}가지의 최고 별을 모두 더하면 지금 {stars}개예요.
            {next && ` 별 ${next.need}개가 되면 ${josa(next.name, "이", "가")} 열려요.`}
          </p>
          <Button onClick={() => useStore.getState().setPanel("stall")} className="mt-3 min-h-12 w-full">
            레모네이드 팔러 가기
          </Button>
        </div>
      </div>
    </Modal>
  );
}
