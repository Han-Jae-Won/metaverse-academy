"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, Compass, Volume2, X } from "lucide-react";
import { snorkelMove } from "@/components/scene/Snorkel";
import {
  OBSERVE_REACH,
  PAID_SNORKELS,
  REEF_BOOK_BONUS,
  REEF_CREATURES,
  REEF_RARITY_LABEL,
  nearestCreature,
  reefBookCount,
  type ReefModelKind,
} from "@/lib/reef";
import { paidSnorkelsToday, snorkeler, useSea } from "@/lib/seaPlay";
import { speakEn } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { English, ListenBar } from "./Listen";
import { Button, Modal, ProgressBar } from "./Modal";

/** Coral reef snorkeling HUD: steer by keys, drag on water, or tap a creature chip, then observe when close. */
export function SnorkelPanel() {
  const reef = useSea((s) => s.reef);
  const discovery = useSea((s) => s.snorkelDiscovery);
  const paid = useSea(paidSnorkelsToday);
  const setPanel = useStore((s) => s.setPanel);
  const count = reefBookCount(reef);

  const [nearState, setNearState] = useState<{ id: ReefModelKind; name: string; emoji: string; inReach: boolean }>({
    id: REEF_CREATURES[0].id,
    name: REEF_CREATURES[0].name,
    emoji: REEF_CREATURES[0].emoji,
    inReach: false,
  });

  const keys = useRef<Record<string, boolean>>({});
  const dragOrigin = useRef<[number, number] | null>(null);

  const syncKeys = useCallback(() => {
    const k = keys.current;
    let x = 0;
    let z = 0;
    if (k.KeyA || k.ArrowLeft) x -= 1;
    if (k.KeyD || k.ArrowRight) x += 1;
    if (k.KeyW || k.ArrowUp) z -= 1;
    if (k.KeyS || k.ArrowDown) z += 1;
    snorkelMove.x = x;
    snorkelMove.z = z;
  }, []);

  const act = useCallback(() => {
    const { creature, dist } = nearestCreature(snorkeler);
    if (dist <= OBSERVE_REACH) {
      useSea.getState().observeReef(creature.id);
    } else {
      // Swim toward the nearest uncollected creature, or the closest one overall
      const currentReef = useSea.getState().reef;
      const unseen = REEF_CREATURES.find((c) => !(currentReef[c.id] ?? 0));
      snorkeler.goalCreature = (unseen ?? creature).id;
    }
  }, []);

  useEffect(() => {
    const moveCodes = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);
    const onDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPanel(null);
        return;
      }
      if (moveCodes.has(e.code)) {
        e.preventDefault();
        keys.current[e.code] = true;
        syncKeys();
        return;
      }
      if (e.code === "Space" || e.code === "Enter") {
        const el = document.activeElement;
        if (el instanceof HTMLButtonElement && !el.dataset.snorkel) return;
        e.preventDefault();
        if (!e.repeat) act();
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (moveCodes.has(e.code)) {
        keys.current[e.code] = false;
        syncKeys();
      }
    };
    const clear = () => {
      keys.current = {};
      snorkelMove.x = 0;
      snorkelMove.z = 0;
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", clear);
      clear();
    };
  }, [act, setPanel, syncKeys]);

  useEffect(() => {
    let raf = 0;
    let lastKey = "";
    const tick = () => {
      const { creature, dist } = nearestCreature(snorkeler);
      const inReach = dist <= OBSERVE_REACH;
      const nextKey = `${creature.id}:${inReach}`;
      if (nextKey !== lastKey) {
        lastKey = nextKey;
        setNearState({ id: creature.id, name: creature.name, emoji: creature.emoji, inReach });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      {/* Touch/mouse drag steering layer over the coral lagoon */}
      <div
        className="fixed inset-0 z-10 touch-none"
        onPointerDown={(e) => {
          dragOrigin.current = [e.clientX, e.clientY];
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragOrigin.current) return;
          const dx = e.clientX - dragOrigin.current[0];
          const dy = e.clientY - dragOrigin.current[1];
          const d = Math.hypot(dx, dy);
          if (d < 8) {
            snorkelMove.x = 0;
            snorkelMove.z = 0;
          } else {
            const k = Math.min(1, d / 48);
            snorkelMove.x = (dx / d) * k;
            snorkelMove.z = (dy / d) * k;
          }
        }}
        onPointerUp={() => {
          dragOrigin.current = null;
          snorkelMove.x = 0;
          snorkelMove.z = 0;
        }}
        onPointerCancel={() => {
          dragOrigin.current = null;
          snorkelMove.x = 0;
          snorkelMove.z = 0;
        }}
      />

      {discovery && (
        <div className="glass rise pointer-events-auto fixed left-1/2 top-[4.5rem] z-30 w-[min(23rem,calc(100vw-1.5rem))] -translate-x-1/2 rounded-2xl !bg-white/95 p-3.5 shadow-xl sm:top-20 short:left-2 short:top-14 short:w-72 short:translate-x-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{discovery.creature.emoji}</span>
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <b className="text-base text-ink">{discovery.creature.name}</b>
                  <span className="text-xs font-bold text-accent">
                    <English>{discovery.creature.en}</English>
                  </span>
                  {discovery.first && <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[11px] font-extrabold text-amber-950">새 발견!</span>}
                </div>
                {discovery.coins > 0 && <div className="text-xs font-bold text-amber-700">코인 +{discovery.coins}</div>}
              </div>
            </div>
            <button
              onClick={() => useSea.setState({ snorkelDiscovery: null })}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="관찰 카드 닫기"
            >
              <X size={16} />
            </button>
          </div>
          <button
            onClick={() => speakEn(`${discovery.creature.en}. ${discovery.creature.sentence.en}`)}
            className="mt-2 flex w-full items-start gap-2.5 rounded-xl bg-sky-50/90 px-3 py-2 text-left hover:bg-sky-100/80"
          >
            <Volume2 size={18} className="mt-0.5 shrink-0 text-accent" aria-label="발음 듣기" />
            <span className="text-sm break-keep">
              <b className="block text-ink">
                <English>{discovery.creature.sentence.en}</English>
              </b>
              <span className="text-xs text-slate-600">{discovery.creature.sentence.ko}</span>
            </span>
          </button>
          <p className="mt-1.5 text-xs break-keep text-slate-500">💡 {discovery.creature.fact}</p>
          <ListenBar text={`${discovery.creature.en}. ${discovery.creature.sentence.en}`} className="mt-2" />
        </div>
      )}

      <div className="fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md sm:bottom-5 short:bottom-2 short:left-auto short:right-2 short:mx-0 short:w-[20rem]">
        <div className="glass rise rounded-3xl !bg-white/95 p-3.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold break-keep text-slate-600 sm:text-sm">
              🤿 도감 {count}/{REEF_CREATURES.length}종 ·{" "}
              {paid < PAID_SNORKELS ? `코인 관찰 ${PAID_SNORKELS - paid}번 남음` : "도감은 계속 모을 수 있어요"}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPanel("reefbook")}
                className="inline-flex min-h-9 items-center gap-1 rounded-full bg-sky-100 px-3 text-xs font-bold text-sky-800 hover:bg-sky-200"
              >
                <BookOpen size={14} /> 도감
              </button>
              <button onClick={() => setPanel(null)} className="hud-btn -mr-1 shrink-0" aria-label="스노클링 그만하기">
                <X />
              </button>
            </div>
          </div>

          <p className="mb-2 text-xs break-keep text-slate-500">
            방향키(또는 물 위 끌기)로 헤엄치거나, 아래 생물 버튼을 눌러 바로 헤엄쳐 가요.
          </p>

          <div className="flex gap-1.5 overflow-x-auto pb-1.5">
            {REEF_CREATURES.map((c) => {
              const seen = (reef[c.id] ?? 0) > 0;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    snorkeler.goalCreature = c.id;
                  }}
                  className={`flex min-h-10 shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold transition active:scale-95 ${
                    seen ? "border-slate-200 bg-white text-slate-700 hover:bg-slate-50" : "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                  }`}
                >
                  <span>{c.emoji}</span>
                  <span>{c.name}</span>
                  {!seen && <span className="text-[10px] font-extrabold text-amber-700">NEW</span>}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-snorkel="1"
            onClick={act}
            className={`mt-2 flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl text-base font-bold text-white transition active:scale-[0.98] ${
              nearState.inReach ? "bg-emerald-600 hover:bg-emerald-500" : "bg-accent hover:brightness-110"
            }`}
          >
            {nearState.inReach ? (
              <>
                <span>
                  📸 {nearState.emoji} {nearState.name} 관찰하기
                </span>
                <kbd className="hidden rounded-md bg-black/15 px-2 py-0.5 text-xs font-semibold sm:inline short:hidden">Space</kbd>
              </>
            ) : (
              <>
                <Compass size={18} />
                <span>가까운 바다 생물에게 헤엄치기</span>
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
}

/** Modal guide of all 10 coral reef marine species. */
export function ReefBookPanel() {
  const reef = useSea((s) => s.reef);
  const reefDone = useSea((s) => s.reefDone);
  const setPanel = useStore((s) => s.setPanel);
  const count = reefBookCount(reef);
  const [lastSpoken, setLastSpoken] = useState(REEF_CREATURES[0].sentence.en);

  return (
    <Modal title="🤿 산호초 바다 생물 도감">
      <div className="mb-4 rounded-2xl bg-sky-50 p-4">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <span className="font-bold text-ink">
            만난 바다 생물 {count} / {REEF_CREATURES.length}종
          </span>
          <span className="text-xs font-semibold text-sky-800">
            {reefDone ? "도감 완성 보너스 달성! 🏆" : `모두 찾으면 보너스 +${REEF_BOOK_BONUS}코인`}
          </span>
        </div>
        <ProgressBar value={count / REEF_CREATURES.length} />
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {REEF_CREATURES.map((c) => {
          const n = reef[c.id] ?? 0;
          const badge = REEF_RARITY_LABEL[c.rarity];
          return (
            <div
              key={c.id}
              className={`rounded-2xl border p-3.5 ${n > 0 ? "border-slate-200 bg-white" : "border-dashed border-slate-200 bg-slate-50/70"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`text-2xl ${n > 0 ? "" : "opacity-35 grayscale"}`}>{c.emoji}</span>
                  <div>
                    <div className="font-bold text-ink">{n > 0 ? c.name : "???"}</div>
                    {n > 0 ? (
                      <div className="text-xs font-semibold text-accent">
                        <English>{c.en}</English>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-600">스노클링에서 만나 봐요</div>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${badge.badge}`}>{badge.label}</span>
                  {n > 0 && <span className="text-[11px] text-slate-500">{n}번 관찰</span>}
                </div>
              </div>
              {n > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const text = `${c.en}. ${c.sentence.en}`;
                      setLastSpoken(text);
                      speakEn(text);
                    }}
                    className="mt-2.5 flex w-full items-start gap-2 rounded-xl bg-slate-50 px-2.5 py-2 text-left text-xs hover:bg-sky-50"
                  >
                    <Volume2 size={15} className="mt-0.5 shrink-0 text-accent" aria-label="발음 듣기" />
                    <span className="break-keep">
                      <b className="block text-slate-800">
                        <English>{c.sentence.en}</English>
                      </b>
                      <span className="text-slate-500">{c.sentence.ko}</span>
                    </span>
                  </button>
                  <p className="mt-1.5 text-[11px] break-keep text-slate-500">💡 {c.fact}</p>
                </>
              )}
            </div>
          );
        })}
      </div>

      {count > 0 && <ListenBar text={lastSpoken} className="mt-4" />}

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button variant="ghost" onClick={() => setPanel("cleanup")}>
          🐚 바다 정화 · 조개 도감
        </Button>
        <Button onClick={() => setPanel("snorkel")}>🤿 스노클링 하러 가기</Button>
      </div>
    </Modal>
  );
}
