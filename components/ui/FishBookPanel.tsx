"use client";

import { useState } from "react";
import { FISH, RARITY } from "@/lib/fish";
import { BOOK_BONUS, bookCount, useFishing } from "@/lib/fishing";
import { speakEn } from "@/lib/speech";
import { useStore } from "@/lib/store";
import type { TimePhase } from "@/lib/timeOfDay";
import { FishArt } from "./FishArt";
import { Button, Modal, ProgressBar } from "./Modal";
import { English, ListenBar } from "./Listen";

const TIME: Record<TimePhase, string> = { morning: "아침", day: "낮", sunset: "노을", night: "밤" };

/** Every fish in the pond. Ones not caught yet show their outline and when they come out. */
export function FishBookPanel() {
  const caught = useFishing((s) => s.caught);
  const best = useFishing((s) => s.best);
  const bookDone = useFishing((s) => s.bookDone);
  const atPond = useStore((s) => s.nearby === "fishing");
  const setPanel = useStore((s) => s.setPanel);
  const n = bookCount(caught);
  const [last, setLast] = useState(() => FISH.find((f) => caught[f.id])?.en);
  return (
    <Modal title="물고기 도감">
      <p className="mb-3 break-keep text-slate-600">
        {bookDone ? "낚시터 물고기를 모두 만났어요. 이제 더 큰 기록에 도전해 보세요!" : `낚시터에서 만난 물고기가 여기에 모여요. 모두 만나면 코인 ${BOOK_BONUS}개를 받아요.`}
      </p>
      <div className="mb-4">
        <div className="mb-1 flex justify-between text-sm font-semibold text-slate-600">
          <span>만난 물고기</span>
          <span>
            {n} / {FISH.length}
          </span>
        </div>
        <ProgressBar value={n / FISH.length} />
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {FISH.map((f) => {
          const count = caught[f.id] ?? 0;
          const r = RARITY[f.rarity];
          const body = (
            <>
              <div className="flex w-full items-center justify-between text-[11px] font-bold">
                <span className={`rounded-full px-2 py-0.5 ${r.chip}`}>{r.name}</span>
                <span className="text-slate-500">{f.when ? f.when.map((w) => TIME[w]).join("·") : "언제나"}</span>
              </div>
              <FishArt fish={f} hidden={!count} className="my-1 w-24" />
              <div className="font-bold text-ink">{count ? f.name : "???"}</div>
              <div className="text-xs font-semibold text-slate-500">{count ? <English>{f.en}</English> : "아직 못 만났어요"}</div>
              {count > 0 && (
                <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                  {count}마리 · 최고 {best[f.id]}cm
                </div>
              )}
            </>
          );
          const box = "flex min-h-40 flex-col items-center rounded-2xl p-3 text-center";
          return count ? (
            <button key={f.id} onClick={() => {
                setLast(f.en);
                speakEn(f.en, 0.8);
              }} className={`${box} bg-slate-50 transition hover:bg-slate-100`} aria-label={`${f.name} 영어 이름 듣기`}>
              {body}
            </button>
          ) : (
            <div key={f.id} className={`${box} border border-dashed border-slate-300`}>
              {body}
            </div>
          );
        })}
      </div>
      {last && <ListenBar text={last} className="mt-3" />}
      <p className="mt-3 text-sm text-slate-500">만난 물고기를 누르면 영어 이름을 들려줘요. 시간대는 화면과 소리 설정에서 바꿀 수 있어요.</p>
      {atPond && (
        <div className="mt-4 flex justify-end">
          <Button onClick={() => setPanel("fishing")}>낚시 계속하기</Button>
        </div>
      )}
    </Modal>
  );
}
