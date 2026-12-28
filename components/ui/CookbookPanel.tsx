"use client";

import { useState } from "react";
import { Check, Clock, House, Users } from "lucide-react";
import { dishesMade, useCook } from "@/lib/cook";
import { ADULT_NOTE, RECIPES, starsOf, type Recipe } from "@/lib/cookRecipes";
import { useStore } from "@/lib/store";
import { Plate } from "./CookArt";
import { BackTitle, Say, Stars } from "./cookParts";
import { Button, Modal, ProgressBar } from "./Modal";

/** Dishes you have made, each with a recipe that works in a real kitchen. */
export function CookbookPanel() {
  const [open, setOpen] = useState<Recipe | null>(null);
  const best = useCook((s) => s.best);
  const home = useCook((s) => s.home);
  const made = useCook(dishesMade);
  const setPanel = useStore((s) => s.setPanel);
  if (open) return <Page r={open} onBack={() => setOpen(null)} />;
  return (
    <Modal title="나의 요리책">
      <p className="break-keep text-slate-600">요리 교실에서 만든 요리의 진짜 레시피가 모여요. 집에서 어른과 함께 만들어 보세요.</p>
      <div className="mt-3 flex items-center gap-3">
        <ProgressBar value={made / RECIPES.length} />
        <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
          {made}/{RECIPES.length}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 short:grid-cols-4">
        {RECIPES.map((r) =>
          r.id in best ? (
            <button key={r.id} data-page={r.id} onClick={() => setOpen(r)} className="relative flex flex-col items-center rounded-2xl bg-slate-100 px-2 py-3 text-center transition hover:bg-slate-200">
              <Plate emoji={r.emoji} small />
              <span className="mt-2 break-keep text-[15px] font-bold leading-tight text-ink">{r.name}</span>
              <Stars n={starsOf(best[r.id])} className="mt-1.5" />
              {home.includes(r.id) && (
                <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-white" title="집에서 만들어 봤어요">
                  <House size={14} aria-label="집에서 만들어 봤어요" />
                </span>
              )}
            </button>
          ) : (
            <div key={r.id} className="flex flex-col items-center rounded-2xl border-2 border-dashed border-slate-200 px-2 py-3 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-xl font-bold text-slate-500">?</span>
              <span className="mt-2 text-[15px] font-semibold leading-tight text-slate-600">{r.country} 요리</span>
              <span className="mt-1.5 text-xs leading-4 text-slate-500">아직 안 만들었어요</span>
            </div>
          ),
        )}
      </div>
      <Button onClick={() => setPanel("cook")} className="mt-5 min-h-14 w-full text-lg">
        {made ? "요리하러 가기" : "첫 요리 만들러 가기"}
      </Button>
    </Modal>
  );
}

function Page({ r, onBack }: { r: Recipe; onBack: () => void }) {
  const done = useCook((s) => s.home.includes(r.id));
  const toggle = useCook((s) => s.toggleHome);
  return (
    <Modal
      title={
        <BackTitle onBack={onBack} back="요리책 목록">
          {r.name}
        </BackTitle>
      }
    >
      <div className="flex items-center gap-4">
        <Plate emoji={r.emoji} small />
        <div className="min-w-0">
          <p className="font-bold text-ink">
            {r.country} · <span lang="en">{r.en}</span>
          </p>
          <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Clock size={16} /> {r.minutes}분쯤
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users size={16} /> {r.serves}명이 먹을 양
            </span>
          </p>
        </div>
      </div>
      <p className="mt-4 break-keep rounded-2xl bg-amber-50 px-4 py-3 text-[15px] leading-relaxed text-amber-900">
        {ADULT_NOTE[r.level]} <b>알레르기 확인:</b> {r.allergens.join(", ")}
      </p>
      <h3 className="mt-5 font-bold text-ink">재료</h3>
      <ul className="mt-1 divide-y divide-slate-200 sm:columns-2 sm:gap-8 short:columns-2">
        {r.amounts.map(([what, amount]) => (
          <li key={what} className="flex min-h-10 break-inside-avoid items-center justify-between gap-3 text-[15px] text-ink">
            <span>{what}</span>
            <span className="text-right font-semibold">{amount}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-slate-600">1컵 200mL · 1큰술 15mL · 1작은술 5mL</p>
      <h3 className="mt-5 font-bold text-ink">만드는 법</h3>
      <ol className="mt-2 space-y-3">
        {r.steps.map((s, i) => (
          <li key={i} className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">{i + 1}</span>
            <div className="min-w-0">
              <p className="break-keep leading-relaxed text-ink">{s.ko}</p>
              <Say en={s.en} bar={false} />
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 break-keep rounded-2xl bg-slate-100 px-4 py-3 text-[15px] leading-relaxed text-slate-700">💡 {r.tip}</p>
      <Button variant={done ? "primary" : "ghost"} onClick={() => toggle(r.id)} className="mt-4 min-h-14 w-full">
        <span className="inline-flex items-center gap-2">
          {done ? <Check size={20} /> : <House size={20} />} 집에서 만들어 봤어요
        </span>
      </Button>
    </Modal>
  );
}
