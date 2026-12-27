"use client";

import { COUNTRIES, standsIn } from "@/lib/countries";
import { LANDMARKS, type Landmark } from "@/lib/landmarks";
import { useStore } from "@/lib/store";
import { nextOnTrip, tripDone, useTour } from "@/lib/tour";
import { Button } from "./Modal";

/** At a landmark: open what the travel information hall knows about the country. */
export function CountryLinks({ l }: { l: Landmark }) {
  const setPanel = useStore((s) => s.setPanel);
  return (
    <span className="flex flex-wrap gap-2">
      {COUNTRIES.filter((c) => standsIn(l, c)).map((c) => (
        <button key={c.id} onClick={() => setPanel(`country:${c.id}`)} className="min-h-9 rounded-full bg-slate-100 px-3 font-semibold text-ink hover:bg-slate-200 pointer-coarse:min-h-11">
          🧭 {c.name} 알아보기
        </button>
      ))}
    </span>
  );
}

/** At a landmark on the trip you planned: how far you are and where to go next. */
export function TripStrip({ l, onGo }: { l: Landmark; onGo: (l: Landmark) => void }) {
  const trip = useTour((s) => s.trip);
  const been = useTour((s) => s.been);
  const setPanel = useStore((s) => s.setPanel);
  if (!trip.includes(l.id) || !been.includes(l.id)) return null;
  const next = LANDMARKS.find((x) => x.id === nextOnTrip({ trip, been }));
  const done = tripDone({ trip, been });
  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/5 p-4">
      <div className="min-w-0 flex-1 basis-56">
        <h3 className="font-bold text-ink">
          🗺️ 내가 짠 여행 <span className="text-sm font-semibold tabular-nums text-slate-600">{done ? "완주" : `${been.length} / ${trip.length}`}</span>
        </h3>
        <p className="break-keep text-sm text-slate-600">{done ? "계획한 곳을 모두 돌았어요!" : next ? `다음은 ${next.flag} ${next.name}` : ""}</p>
      </div>
      {next ? <Button onClick={() => onGo(next)}>다음 명소로 가기</Button> : <Button onClick={() => setPanel("mytrip")}>새 여행 짜기</Button>}
    </section>
  );
}
