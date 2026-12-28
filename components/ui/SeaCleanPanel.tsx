"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import { boardBoat } from "@/components/scene/Boat";
import { teleportRequest } from "@/components/scene/Player";
import { BOARD, DEBRIS_COUNT, SHELL_COUNT, SHELL_KINDS, WHALE_COUNT, shellBookCount } from "@/lib/sea";
import {
  ALL_DEBRIS_BONUS,
  ALL_SHELLS_BONUS,
  ALL_WHALES_BONUS,
  SHELL_BOOK_BONUS,
  debrisGotToday,
  shellsGotToday,
  useSea,
  whalesGotToday,
} from "@/lib/seaPlay";
import { speakEn } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { English, ListenBar } from "./Listen";
import { Button, Modal, ProgressBar } from "./Modal";

/** Ocean cleanup & seashell guide board: tracks beach shells, drifting ocean debris, whale watching, and shell cards. */
export function SeaCleanPanel() {
  const shells = useSea((s) => s.shells);
  const shellsDone = useSea((s) => s.shellsDone);
  const shellsToday = useSea(shellsGotToday);
  const debrisToday = useSea(debrisGotToday);
  const whalesToday = useSea(whalesGotToday);
  const setPanel = useStore((s) => s.setPanel);
  const count = shellBookCount(shells);
  const [lastSpoken, setLastSpoken] = useState(SHELL_KINDS[0].sentence.en);

  const sailOut = () => {
    setPanel(null);
    teleportRequest.current = [...BOARD];
    setTimeout(() => boardBoat(), 40);
  };

  return (
    <Modal title="🐚 바다 정화 · 조개 보물 도감">
      <div className="mb-4 grid gap-2.5 sm:grid-cols-3">
        <div className="rounded-2xl bg-amber-50 p-3.5">
          <div className="text-xs font-bold text-amber-800">오늘 해변 조개 줍기</div>
          <div className="mt-1 text-xl font-extrabold text-ink">
            🐚 {shellsToday.length} / {SHELL_COUNT}
          </div>
          <div className="mt-0.5 text-[11px] break-keep text-slate-600">모래사장을 걸어 주워요 · 완주 +{ALL_SHELLS_BONUS}</div>
        </div>
        <div className="rounded-2xl bg-emerald-50 p-3.5">
          <div className="text-xs font-bold text-emerald-800">오늘 바다 표류물 정화</div>
          <div className="mt-1 text-xl font-extrabold text-ink">
            ♻️ {debrisToday.length} / {DEBRIS_COUNT}
          </div>
          <div className="mt-0.5 text-[11px] break-keep text-slate-600">배를 타고 건져요 · 완주 +{ALL_DEBRIS_BONUS}</div>
        </div>
        <div className="rounded-2xl bg-sky-50 p-3.5">
          <div className="text-xs font-bold text-sky-800">오늘 고래 · 돌고래 관찰</div>
          <div className="mt-1 text-xl font-extrabold text-ink">
            🐋 {whalesToday.length} / {WHALE_COUNT}
          </div>
          <div className="mt-0.5 text-[11px] break-keep text-slate-600">배로 물기둥을 찾아요 · 완주 +{ALL_WHALES_BONUS}</div>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        <Button onClick={sailOut}>⛵ 배 타고 바다 정화 · 고래 보러 가기</Button>
        <Button variant="ghost" onClick={() => setPanel("snorkel")}>
          🤿 산호초 스노클링
        </Button>
        <Button variant="ghost" onClick={() => setPanel("swim")}>
          🏊 바다 수영 레이스
        </Button>
      </div>

      <div className="mb-3 rounded-2xl bg-slate-50 p-4">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <span className="font-bold text-ink">
            조개 · 바다 보물 도감 {count} / {SHELL_KINDS.length}종
          </span>
          <span className="text-xs font-semibold text-amber-800">
            {shellsDone ? "도감 완성 보너스 달성! 🏆" : `6종을 모두 모으면 보너스 +${SHELL_BOOK_BONUS}코인`}
          </span>
        </div>
        <ProgressBar value={count / SHELL_KINDS.length} />
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {SHELL_KINDS.map((k) => {
          const n = shells[k.id] ?? 0;
          return (
            <div
              key={k.id}
              className={`rounded-2xl border p-3.5 ${n > 0 ? "border-slate-200 bg-white" : "border-dashed border-slate-200 bg-slate-50/70"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`text-2xl ${n > 0 ? "" : "opacity-35 grayscale"}`}>{k.emoji}</span>
                  <div>
                    <div className="font-bold text-ink">{n > 0 ? k.name : "???"}</div>
                    {n > 0 ? (
                      <div className="text-xs font-semibold text-accent">
                        <English>{k.en}</English>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-600">해변 모래사장에서 찾아봐요</div>
                    )}
                  </div>
                </div>
                {n > 0 && <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">{n}개 수집</span>}
              </div>

              {n > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const text = `${k.en}. ${k.sentence.en}`;
                      setLastSpoken(text);
                      speakEn(text);
                    }}
                    className="mt-2.5 flex w-full items-start gap-2 rounded-xl bg-slate-50 px-2.5 py-2 text-left text-xs hover:bg-amber-50/70"
                  >
                    <Volume2 size={15} className="mt-0.5 shrink-0 text-accent" aria-label="발음 듣기" />
                    <span className="break-keep">
                      <b className="block text-slate-800">
                        <English>{k.sentence.en}</English>
                      </b>
                      <span className="text-slate-500">{k.sentence.ko}</span>
                    </span>
                  </button>
                  <p className="mt-1.5 text-[11px] break-keep text-slate-500">💡 {k.note}</p>
                </>
              )}
            </div>
          );
        })}
      </div>

      {count > 0 && <ListenBar text={lastSpoken} className="mt-4" />}
    </Modal>
  );
}
