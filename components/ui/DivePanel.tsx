"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowDown, ArrowUp, BookOpen, Camera, Compass, Eye, Volume2, X } from "lucide-react";
import { diveHelm, diveView } from "@/components/scene/DeepSea";
import {
  DEEP_BOOK_BONUS,
  DIVE_ANIMALS,
  DIVE_PLACES,
  DIVE_RARITY_LABEL,
  PAID_DIVES,
  SNAP_REACH,
  deepBookCount,
  gauge,
  nearestAnimal,
  placeAtDive,
  type DiveAnimal,
  type DivePlace,
} from "@/lib/dive";
import { paidDivesToday, sub, useSea } from "@/lib/seaPlay";
import { speakEn } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { English, ListenBar } from "./Listen";
import { Button, Modal, ProgressBar } from "./Modal";

const PLACE_ORDER: DivePlace[] = ["reef", "kelp", "wreck", "open", "trench"];

/** In the submarine: steer, dive, and photograph what you meet. */
export function DivePanel() {
  const deep = useSea((s) => s.deep);
  const discovery = useSea((s) => s.deepDiscovery);
  const paid = useSea(paidDivesToday);
  const setPanel = useStore((s) => s.setPanel);
  const [near, setNear] = useState<{ animal: DiveAnimal; inReach: boolean }>({ animal: DIVE_ANIMALS[0], inReach: false });
  const [place, setPlace] = useState<DivePlace>("reef");
  const [inside, setInside] = useState(false);
  const [flash, setFlash] = useState(0);
  const keys = useRef<Record<string, boolean>>({});
  const drag = useRef<[number, number] | null>(null);
  const metres = useRef<HTMLSpanElement>(null);

  const syncKeys = useCallback(() => {
    const k = keys.current;
    const on = (...codes: string[]) => (codes.some((c) => k[c]) ? 1 : 0);
    diveHelm.turn = on("KeyD", "ArrowRight") - on("KeyA", "ArrowLeft");
    diveHelm.go = on("KeyW", "ArrowUp") - on("KeyS", "ArrowDown");
    diveHelm.rise = on("KeyR", "PageUp") - on("KeyF", "PageDown");
  }, []);

  const snap = useCallback((id: DiveAnimal["id"]) => {
    setFlash((n) => n + 1);
    useSea.getState().photographDeep(id);
  }, []);

  const act = useCallback(() => {
    const seen = useSea.getState().deep;
    const { animal, dist } = nearestAnimal(sub, seen);
    const fresh = DIVE_ANIMALS.filter((a) => !seen[a.id]);
    // one you have already met has its own small button, so this one leads on to the next
    if (dist <= SNAP_REACH && (!seen[animal.id] || !fresh.length)) return snap(animal.id);
    // off to the closest one you have not met yet
    const list = fresh.length ? fresh : DIVE_ANIMALS;
    sub.goal = list.reduce((a, b) => (Math.hypot(a.home[0] - sub.x, a.home[1] - sub.z) <= Math.hypot(b.home[0] - sub.x, b.home[1] - sub.z) ? a : b)).id;
  }, [snap]);

  const look = useCallback(() => setInside((diveView.inside = !diveView.inside)), []);

  useEffect(() => {
    const steer = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "KeyR", "KeyF", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown"]);
    const down = (e: KeyboardEvent) => {
      if (e.key === "Escape") return setPanel(null);
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (steer.has(e.code)) {
        e.preventDefault();
        keys.current[e.code] = true;
        return syncKeys();
      }
      if (e.code === "KeyV" && !e.repeat) look();
      if (e.code === "Space" || e.code === "Enter") {
        const el = document.activeElement;
        if (el instanceof HTMLButtonElement && !el.dataset.dive) return;
        e.preventDefault();
        if (!e.repeat) act();
      }
    };
    const up = (e: KeyboardEvent) => {
      if (!steer.has(e.code)) return;
      keys.current[e.code] = false;
      syncKeys();
    };
    const clear = () => {
      keys.current = {};
      syncKeys();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
      clear();
    };
  }, [act, look, setPanel, syncKeys]);

  useEffect(() => {
    const tick = () => {
      const { animal, dist } = nearestAnimal(sub, useSea.getState().deep);
      const inReach = dist <= SNAP_REACH;
      setNear((was) => (was.animal === animal && was.inReach === inReach ? was : { animal, inReach }));
      setPlace(placeAtDive(sub.x, sub.y, sub.z));
      if (metres.current) metres.current.textContent = `${Math.round(gauge(sub.y)).toLocaleString()}m`;
    };
    tick();
    const t = setInterval(tick, 150);
    return () => clearInterval(t);
  }, []);

  const letGo = () => {
    drag.current = null;
    diveHelm.turn = diveHelm.go = 0;
  };
  /** Buttons you hold down to rise or sink. */
  const hold = (rise: number) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      diveHelm.rise = rise;
    },
    onPointerUp: () => void (diveHelm.rise = 0),
    onPointerCancel: () => void (diveHelm.rise = 0),
    onLostPointerCapture: () => void (diveHelm.rise = 0),
    onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(),
  });
  const known = !!deep[near.animal.id];
  const shoot = near.inReach && (!known || deepBookCount(deep) === DIVE_ANIMALS.length);
  const chips = PLACE_ORDER.flatMap((p) => DIVE_ANIMALS.filter((a) => a.place === p));

  return (
    <>
      {/* drag anywhere on the water to steer */}
      <div
        className="fixed inset-0 z-10 touch-none"
        onPointerDown={(e) => {
          drag.current = [e.clientX, e.clientY];
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const dx = e.clientX - drag.current[0];
          const dy = e.clientY - drag.current[1];
          const d = Math.hypot(dx, dy);
          const k = d < 8 ? 0 : Math.min(1, d / 60) / d;
          diveHelm.turn = dx * k;
          // a thumb pushed almost sideways means turn, not back up
          diveHelm.go = dy > 0 && dy < Math.abs(dx) ? 0 : -dy * k;
        }}
        onPointerUp={letGo}
        onPointerCancel={letGo}
      />
      {flash > 0 && <div key={flash} className="dive-flash" aria-hidden />}

      <div className="glass-dark pointer-events-none fixed left-1/2 top-[7.75rem] z-20 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-bold sm:top-20 short:left-20 short:top-16 short:translate-x-0">
        <span role="status">
          {DIVE_PLACES[place].emoji} {DIVE_PLACES[place].name}
        </span>
        <span className="opacity-60">수심</span>
        <span ref={metres} className="min-w-12 tabular-nums text-cyan-200" />
      </div>

      <div className="fixed right-2 top-[42%] z-20 flex -translate-y-1/2 flex-col gap-2 sm:right-4 short:left-2 short:right-auto short:top-1/2">
        <button type="button" {...hold(1)} className="glass-dark flex h-14 w-14 touch-none select-none flex-col items-center justify-center rounded-2xl text-[11px] font-bold active:brightness-150" aria-label="올라가기 (누르고 있기)">
          <ArrowUp size={22} /> 위로
        </button>
        <button type="button" {...hold(-1)} className="glass-dark flex h-14 w-14 touch-none select-none flex-col items-center justify-center rounded-2xl text-[11px] font-bold active:brightness-150" aria-label="내려가기 (누르고 있기)">
          <ArrowDown size={22} /> 아래로
        </button>
        <button type="button" onClick={look} aria-pressed={inside} className={`flex h-14 w-14 select-none flex-col items-center justify-center rounded-2xl text-[11px] font-bold ${inside ? "bg-accent text-white" : "glass-dark"}`}>
          <Eye size={20} /> 창밖
        </button>
      </div>

      {discovery && <Discovery />}

      <div className="fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md sm:bottom-5 short:bottom-2 short:left-auto short:right-2 short:mx-0 short:w-[20rem]">
        <div className="glass rise rounded-3xl !bg-white/95 p-3">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold break-keep text-slate-600 sm:text-sm">
              도감 {deepBookCount(deep)}/{DIVE_ANIMALS.length}종 · {paid < PAID_DIVES ? `코인 사진 ${PAID_DIVES - paid}장 남음` : "도감은 계속 모을 수 있어요"}
            </span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPanel("deepbook")} className="inline-flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-sky-100 px-3 text-xs font-bold text-sky-800 hover:bg-sky-200">
                <BookOpen size={14} /> 도감
              </button>
              <button onClick={() => setPanel(null)} className="hud-btn -mr-1 shrink-0" aria-label="잠수함에서 내리기">
                <X />
              </button>
            </div>
          </div>
          <p className="mb-1.5 text-xs break-keep text-slate-600">
            <span className="hidden sm:pointer-fine:inline">방향키로 나아가고 돌아요. R 위로, F 아래로, V 창밖 보기.</span>
            <span className="sm:pointer-fine:hidden">물 위를 끌어 움직이고, 생물을 누르면 데려다줘요.</span>
          </p>
          <div className="flex gap-1.5 overflow-x-auto pb-1.5">
            {chips.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => void (sub.goal = a.id)}
                className={`flex min-h-10 shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold transition active:scale-95 ${
                  deep[a.id] ? "border-slate-200 bg-white text-slate-700 hover:bg-slate-50" : "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                }`}
              >
                <span>{a.emoji}</span>
                <span>{a.name}</span>
              </button>
            ))}
          </div>
          <div className="mt-1 flex gap-2">
            <button
              type="button"
              data-dive="1"
              onClick={act}
              className={`flex min-h-13 min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl px-3 text-base font-bold text-white transition active:scale-[0.98] ${
                shoot ? "bg-emerald-700 hover:bg-emerald-600" : "bg-accent hover:brightness-110"
              }`}
            >
              {shoot ? <Camera size={19} /> : <Compass size={18} />}
              <span className="truncate">{shoot ? `${near.animal.name} 사진 찍기` : "새 바다 생물 찾아가기"}</span>
              <kbd className="hidden rounded-md bg-black/15 px-2 py-0.5 text-xs font-semibold sm:pointer-fine:inline short:hidden">Space</kbd>
            </button>
            {near.inReach && !shoot && (
              <button type="button" onClick={() => snap(near.animal.id)} className="flex min-h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-emerald-700 text-white transition hover:bg-emerald-600 active:scale-95" aria-label={`${near.animal.name} 한 장 더 찍기`}>
                <Camera size={20} />
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function Discovery() {
  const { animal, first, coins } = useSea((s) => s.deepDiscovery)!;
  const words = `${animal.en}. ${animal.sentence.en}`;
  return (
    <div className="glass rise pointer-events-auto fixed left-1/2 top-[4.5rem] z-30 w-[min(23rem,calc(100vw-1.5rem))] -translate-x-1/2 rounded-2xl !bg-white/95 p-3 shadow-xl sm:left-auto sm:right-24 sm:top-24 sm:translate-x-0 short:left-20 short:right-auto short:top-12 short:w-72 short:translate-x-0">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{animal.emoji}</span>
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <b className="text-base text-ink">{animal.name}</b>
              <span className="text-xs font-bold text-accent">
                <English>{animal.en}</English>
              </span>
              {first && <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[11px] font-extrabold text-amber-950">새 발견!</span>}
            </div>
            {coins > 0 && <div className="text-xs font-bold text-amber-700">코인 +{coins}</div>}
          </div>
        </div>
        <button onClick={() => useSea.setState({ deepDiscovery: null })} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100" aria-label="관찰 카드 닫기">
          <X size={16} />
        </button>
      </div>
      <button onClick={() => speakEn(words)} className="mt-1.5 flex w-full items-start gap-2.5 rounded-xl bg-sky-50/90 px-3 py-2 text-left hover:bg-sky-100/80">
        <Volume2 size={18} className="mt-0.5 shrink-0 text-accent" aria-label="발음 듣기" />
        <span className="text-sm break-keep">
          <b className="block text-ink">
            <English>{animal.sentence.en}</English>
          </b>
          <span className="text-xs text-slate-600">{animal.sentence.ko}</span>
        </span>
      </button>
      <p className="mt-1.5 text-xs break-keep text-slate-600">💡 {animal.fact}</p>
      <ListenBar text={words} className="mt-2" />
    </div>
  );
}

/** The book of everything photographed from the submarine, place by place. */
export function DeepBookPanel() {
  const deep = useSea((s) => s.deep);
  const done = useSea((s) => s.deepDone);
  const setPanel = useStore((s) => s.setPanel);
  const count = deepBookCount(deep);
  const [last, setLast] = useState("");
  return (
    <Modal title="🌊 잠수함 바다 도감">
      <div className="mb-4 rounded-2xl bg-sky-50 p-4">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-bold text-ink">
            만난 바다 생물 {count} / {DIVE_ANIMALS.length}종
          </span>
          <span className="text-xs font-semibold text-sky-800">{done ? "도감 완성! 🏆" : `모두 만나면 +${DEEP_BOOK_BONUS}코인`}</span>
        </div>
        <ProgressBar value={count / DIVE_ANIMALS.length} />
      </div>
      {last && <ListenBar text={last} className="mb-4" />}
      {PLACE_ORDER.map((p) => (
        <section key={p} className="mb-5">
          <h3 className="mb-2 font-bold text-ink">
            {DIVE_PLACES[p].emoji} {DIVE_PLACES[p].name}
          </h3>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {DIVE_ANIMALS.filter((a) => a.place === p).map((a) => {
              const n = deep[a.id] ?? 0;
              const badge = DIVE_RARITY_LABEL[a.rarity];
              const words = `${a.en}. ${a.sentence.en}`;
              return (
                <div key={a.id} className={`rounded-2xl border p-3.5 ${n ? "border-slate-200 bg-white" : "border-dashed border-slate-200 bg-slate-50/70"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-2xl ${n ? "" : "opacity-35 grayscale"}`}>{a.emoji}</span>
                      <div>
                        <div className="font-bold text-ink">{n ? a.name : "???"}</div>
                        <div className="text-xs font-semibold text-slate-600">{n ? <English>{a.en}</English> : `${DIVE_PLACES[p].name}에서 만나요`}</div>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${badge.badge}`}>{badge.label}</span>
                      {n > 0 && <span className="text-[11px] text-slate-600">사진 {n}장</span>}
                    </div>
                  </div>
                  {n > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setLast(words);
                          speakEn(words);
                        }}
                        className="mt-2.5 flex w-full items-start gap-2 rounded-xl bg-slate-50 px-2.5 py-2 text-left text-xs hover:bg-sky-50"
                      >
                        <Volume2 size={15} className="mt-0.5 shrink-0 text-accent" aria-label="발음 듣기" />
                        <span className="break-keep">
                          <b className="block text-slate-800">
                            <English>{a.sentence.en}</English>
                          </b>
                          <span className="text-slate-600">{a.sentence.ko}</span>
                        </span>
                      </button>
                      <p className="mt-1.5 text-xs break-keep text-slate-600">💡 {a.fact}</p>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" onClick={() => setPanel("reefbook")}>
          🤿 산호초 도감
        </Button>
        <Button onClick={() => setPanel("submarine")}>🌊 잠수함 타러 가기</Button>
      </div>
    </Modal>
  );
}
