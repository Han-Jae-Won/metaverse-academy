"use client";

import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useAdventure } from "@/lib/adventure";
import { LANDMARKS, type Landmark } from "@/lib/landmarks";
import { useStore } from "@/lib/store";
import { WALKS, WALK_REWARD, nextStop, walkComplete, walkCount, walkWith, type Walk } from "@/lib/walks";
import { Button } from "./Modal";

const place = (id: string) => LANDMARKS.find((l) => l.id === id)!;

/** The round stamp of a finished walk. */
function WalkStamp({ w, day, fresh }: { w: Walk; day: string; fresh?: boolean }) {
  return (
    <span className={`flex h-20 w-20 shrink-0 -rotate-6 flex-col items-center justify-center rounded-full border-[3px] border-double border-accent text-accent ${fresh ? "stamp-in" : ""}`}>
      <span className="text-2xl leading-none">{w.emoji}</span>
      <span className="mt-1 text-[11px] font-extrabold leading-tight">산책 완주</span>
      <span className="text-[10px] font-semibold tabular-nums leading-tight">{day.slice(2).replaceAll("-", ".")}</span>
    </span>
  );
}

/** Every themed walk. One is open at a time; `onGo` rides to a stop. */
export function WalkList({ onGo }: { onGo: (l: Landmark) => void }) {
  const stamps = useStore((s) => s.stamps);
  const days = useAdventure((s) => s.walkDays);
  const stampWalk = useAdventure((s) => s.stampWalk);
  // start with a walk already begun, or the first one left
  const [open, setOpen] = useState<string | null>(() => {
    const left = WALKS.filter((w) => !days[w.id]);
    return (left.find((w) => walkCount(w, stamps)) ?? left[0])?.id ?? null;
  });
  const [fresh, setFresh] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      <p className="break-keep text-sm text-slate-600">
        주제에 맞는 명소를 3곳씩 묶었어요. 세 곳의 여권 도장을 모으면 산책 도장과 코인 {WALK_REWARD}개를 받고, 사진 엽서에도 완주 표시가 찍혀요.
      </p>
      {WALKS.map((w) => {
        const n = walkCount(w, stamps);
        const day = days[w.id];
        const next = nextStop(w, stamps);
        const expanded = open === w.id;
        return (
          <section key={w.id} data-walk={w.id} className="rounded-2xl bg-slate-50">
            <button onClick={() => setOpen(expanded ? null : w.id)} aria-expanded={expanded} className="flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 py-2 text-left hover:bg-slate-100">
              <span className="text-2xl">{w.emoji}</span>
              <span className="min-w-0 flex-1 break-keep font-bold text-ink">{w.name}</span>
              <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-600">{day ? "완주" : `${n} / ${w.stops.length}`}</span>
              <ChevronDown size={18} className={`shrink-0 text-slate-500 transition ${expanded ? "rotate-180" : ""}`} />
            </button>
            {expanded && (
              <div className="px-4 pb-4">
                <p className="mb-3 break-keep text-sm text-slate-600">{w.intro}</p>
                <ol className="space-y-1">
                  {w.stops.map((s, i) => {
                    const l = place(s.id);
                    const got = stamps.includes(s.id);
                    return (
                      <li key={s.id}>
                        <button onClick={() => onGo(l)} className="flex min-h-14 w-full items-center gap-3 rounded-xl bg-white px-3 py-2 text-left hover:bg-accent/5">
                          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${got ? "bg-accent text-white" : "bg-slate-100 text-slate-600"}`}>{got ? <Check size={16} strokeWidth={3} aria-label="도장 받음" /> : i + 1}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-bold text-ink">
                              {l.emoji} {l.name}
                            </span>
                            <span className="block break-keep text-sm text-slate-600">{s.look}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <div className="mt-3 flex items-center justify-end gap-3">
                  {day ? (
                    <>
                      <span className="min-w-0 flex-1 break-keep text-sm text-slate-600">세 곳 중 한 곳에 다시 가서 완주 기념 사진 엽서를 만들어 보세요.</span>
                      <WalkStamp w={w} day={day} fresh={fresh === w.id} />
                    </>
                  ) : walkComplete(w, stamps) ? (
                    <Button
                      variant="success"
                      onClick={() => {
                        stampWalk(w);
                        setFresh(w.id);
                      }}
                    >
                      산책 도장 찍기 (+{WALK_REWARD})
                    </Button>
                  ) : (
                    next && <Button onClick={() => onGo(place(next.id))}>{n ? "다음 명소로 가기" : "산책 시작하기"}</Button>
                  )}
                </div>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

/** At a landmark that belongs to a walk: how far you are and where to go next. */
export function WalkStrip({ l, onGo, onPhoto }: { l: Landmark; onGo: (l: Landmark) => void; onPhoto: () => void }) {
  const w = walkWith(l.id);
  const stamps = useStore((s) => s.stamps);
  const day = useAdventure((s) => (w ? s.walkDays[w.id] : undefined));
  const stampWalk = useAdventure((s) => s.stampWalk);
  const [fresh, setFresh] = useState(false);
  if (!w) return null;
  const next = nextStop(w, stamps, l.id);
  const here = w.stops.find((s) => s.id === l.id)!;
  const ready = !day && walkComplete(w, stamps);
  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/5 p-4">
      <div className="min-w-0 flex-1 basis-56">
        <h3 className="font-bold text-ink">
          {w.emoji} {w.name} <span className="text-sm font-semibold tabular-nums text-slate-600">{day ? "완주" : `도장 ${walkCount(w, stamps)} / ${w.stops.length}`}</span>
        </h3>
        <p className="break-keep text-sm text-slate-600">{day ? "완주를 축하해요! 여기서 찍는 엽서에는 완주 표시가 찍혀요." : ready ? "세 곳을 모두 돌았어요!" : here.look}</p>
      </div>
      {day ? (
        <>
          <WalkStamp w={w} day={day} fresh={fresh} />
          <Button onClick={onPhoto}>완주 엽서 만들기</Button>
        </>
      ) : ready ? (
        <Button
          variant="success"
          onClick={() => {
            stampWalk(w);
            setFresh(true);
          }}
        >
          산책 도장 찍기 (+{WALK_REWARD})
        </Button>
      ) : (
        stamps.includes(l.id) && next && <Button onClick={() => onGo(place(next.id))}>다음: {place(next.id).name}</Button>
      )}
    </section>
  );
}
