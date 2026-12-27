"use client";

import { useEffect, useMemo, useState } from "react";
import { rideToLandmark } from "@/components/scene/Trip";
import { blip } from "@/lib/ambient";
import { COUNTRIES, countryOf, shuffle, standsIn, type Country } from "@/lib/countries";
import { LANDMARKS } from "@/lib/landmarks";
import { outfitFor, type CityWeather } from "@/lib/lifeQuestions";
import { BAG_SIZE, packingCards } from "@/lib/packing";
import { speakEn, stopSpeaking } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { PACK_COINS_PER_STAR, PAID_BAGS, useTour } from "@/lib/tour";
import { English, ListenBar } from "./Listen";
import { Button, Modal } from "./Modal";
import { useCapitalWeather } from "./useCapitalWeather";

/** Three countries whose weather asks for different clothes, as far as today allows. */
function offer(weather: Record<string, CityWeather>): Country[] {
  const list = shuffle(COUNTRIES.filter((c) => c.id !== "KR" && weather[c.id]));
  const kinds = new Set<string>();
  const varied = list.filter((c) => {
    const kind = outfitFor(weather[c.id]);
    return !kinds.has(kind) && kinds.add(kind);
  });
  return [...new Set([...varied, ...list])].slice(0, 3);
}

export function PackingPanel({ id }: { id?: string }) {
  const { weather, retry } = useCapitalWeather();
  const [picked, setPicked] = useState<string | undefined>(id);
  const [round, setRound] = useState(0);
  const setPanel = useStore((s) => s.setPanel);
  useEffect(() => stopSpeaking, []);
  const ready = weather && weather !== "failed" ? weather : null;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- a new round offers new countries
  const choices = useMemo(() => (ready ? offer(ready) : []), [ready, round]);
  const c = picked ? countryOf(picked) : undefined;
  return (
    <Modal title="🧳 여행 가방 싸기">
      {weather === "failed" || (ready && c && !ready[c.id]) ? (
        <div className="py-8 text-center">
          <p className="mb-4 break-keep text-slate-600">그곳 날씨를 지금 가져오지 못해서 짐을 고를 수 없어요. 잠시 뒤에 다시 해 주세요.</p>
          <div className="flex justify-center gap-2">
            <Button variant="ghost" onClick={() => setPanel("countries")}>
              나라 안내소로
            </Button>
            <Button onClick={retry}>다시 불러오기</Button>
          </div>
        </div>
      ) : !ready ? (
        <p className="py-12 text-center font-semibold text-slate-600">세계 날씨를 알아보는 중이에요</p>
      ) : c ? (
        <Bag
          key={`${c.id}${round}`}
          c={c}
          w={ready[c.id]}
          onAgain={() => {
            setPicked(undefined);
            setRound(round + 1);
          }}
        />
      ) : (
        <>
          <p className="mb-4 break-keep text-slate-600">
            어디로 떠날까요? 그곳의 지금 날씨를 보고 비행기에 들고 탈 가방에 넣을 것을 골라요. 별 하나에 코인 {PACK_COINS_PER_STAR}개, 하루 {PAID_BAGS}번까지 받아요.
          </p>
          <div className="grid gap-2">
            {choices.map((x) => (
              <button key={x.id} onClick={() => setPicked(x.id)} className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-slate-200 px-4 py-2 text-left hover:border-accent">
                <span className="text-3xl">{x.flag}</span>
                <span className="min-w-0 flex-1 break-keep">
                  <span className="block font-bold text-ink">{x.name}</span>
                  <span className="block text-sm text-slate-600">{x.capital}</span>
                </span>
                <span className="shrink-0 font-bold text-ink">{ready[x.id].badge}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </Modal>
  );
}

function Bag({ c, w, onAgain }: { c: Country; w: CityWeather; onAgain: () => void }) {
  const packed = useTour((s) => s.packed);
  const setPanel = useStore((s) => s.setPanel);
  const [cards] = useState(() => packingCards(w));
  const [tried, setTried] = useState<string[]>([]);
  const [result, setResult] = useState<{ stars: number; coins: number } | null>(null);
  const inBag = cards.filter((x) => x.fits && tried.includes(x.id));
  const last = cards.find((x) => x.id === tried[tried.length - 1]);
  const choose = (x: (typeof cards)[number]) => {
    speakEn(x.en);
    if (tried.includes(x.id) || result) return;
    const now = [...tried, x.id];
    setTried(now);
    if (!x.fits) return blip(240, 0.22, { to: 170, type: "triangle", gain: 0.1 });
    [523, 659].forEach((f, k) => blip(f, 0.12, { when: k * 0.08, type: "triangle", gain: 0.1 }));
    if (inBag.length + 1 === BAG_SIZE) setResult(packed(now.length - BAG_SIZE));
  };
  const place = LANDMARKS.find((l) => standsIn(l, c))!;
  return (
    <div>
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-accent/10 px-4 py-3">
        <span className="break-keep font-bold text-ink">
          {c.flag} {c.name} {c.capital !== c.name && c.capital}
        </span>
        <span className="shrink-0 text-lg font-bold text-ink">{w.badge}</span>
      </div>
      <div className="my-3 flex items-center justify-between gap-3">
        <p className="break-keep font-semibold text-ink">가방에 넣을 것 {BAG_SIZE}가지를 골라요</p>
        <span className="shrink-0 font-semibold tabular-nums text-slate-600" aria-label={`${BAG_SIZE}개 중 ${inBag.length}개 넣음`}>
          🧳 {inBag.length} / {BAG_SIZE}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {cards.map((x) => {
          const seen = tried.includes(x.id);
          return (
            <button
              key={x.id}
              onClick={() => choose(x)}
              className={`flex min-h-28 flex-col items-center justify-center rounded-2xl border-2 px-2 py-2 text-center ${seen ? (x.fits ? "border-emerald-500 bg-emerald-50" : "border-slate-200 bg-slate-100") : "border-slate-200 hover:border-accent"}`}
            >
              <span className={`text-3xl ${seen && !x.fits ? "opacity-40" : ""}`}>{x.emoji}</span>
              <span className="mt-1 font-bold leading-tight text-ink">
                <English>{x.en}</English>
              </span>
              <span className="min-h-5 text-sm text-slate-600">{seen ? x.ko : ""}</span>
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-3 min-h-12 break-keep text-slate-700">
        {last && (
          <>
            <b>{last.ko}</b>: {last.why}
          </>
        )}
      </p>
      {last && <ListenBar text={last.en} />}
      {result && (
        <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-center">
          <div className="text-3xl" aria-label={`별 ${result.stars}개`}>
            {"⭐".repeat(result.stars)}
          </div>
          <p className="mb-3 mt-1 break-keep font-semibold text-ink">가방을 다 쌌어요! {result.coins ? `코인 ${result.coins}개를 받았어요.` : "오늘 코인은 다 받았어요."}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="ghost" onClick={onAgain}>
              다른 나라 가방 싸기
            </Button>
            <Button
              onClick={() => {
                setPanel(null);
                rideToLandmark(place);
              }}
            >
              {place.name} 보러 떠나기
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
