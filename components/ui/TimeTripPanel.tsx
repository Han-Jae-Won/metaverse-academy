"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { rideToLandmark } from "@/components/scene/Trip";
import { scoreOf, shuffle, starsOf } from "@/lib/cookRecipes";
import { NEW_BONUS, useHistory, type HistoryResult } from "@/lib/history";
import { TRIPS, type Question, type Trip } from "@/lib/historyTrips";
import { LANDMARKS } from "@/lib/landmarks";
import { useStore } from "@/lib/store";
import { BackTitle, Choices, Feedback, NEXT, Say, Stars, useAnswer } from "./cookParts";
import { EndButtons, ResultLine, StarCoins } from "./historyParts";
import { Button, Modal, ProgressBar } from "./Modal";

const sky = (t: Trip) => ({ background: `linear-gradient(160deg, ${t.sky[0]}, ${t.sky[1]})` });

/** Pick a day in the past, find what cannot be there yet, and answer two questions. */
export function TimeTripPanel() {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [round, setRound] = useState(0);
  const best = useHistory((s) => s.trips);
  if (trip) return <Travel key={`${trip.id}${round}`} t={trip} onExit={() => setTrip(null)} onAgain={() => setRound(round + 1)} />;
  return (
    <Modal title="시간 여행">
      <p className="break-keep text-slate-600">가고 싶은 때를 고르세요. 그때 없던 물건 두 가지를 찾고, 옛사람들의 생각을 맞혀 봐요. 시간 제한은 없어요.</p>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 short:grid-cols-4">
        {TRIPS.map((t) => (
          <button key={t.id} data-trip={t.id} onClick={() => setTrip(t)} className="flex flex-col overflow-hidden rounded-2xl bg-slate-100 text-left transition hover:bg-slate-200">
            <span className="flex h-16 items-center justify-center text-4xl short:h-12 short:text-3xl" style={sky(t)}>
              {t.emoji}
            </span>
            <span className="flex flex-1 flex-col px-3 pb-3 pt-2">
              <span className="break-keep text-[15px] font-bold leading-tight text-ink">{t.name}</span>
              <span className="mt-0.5 flex-1 break-keep text-[13px] leading-snug text-slate-600">{t.when}</span>
              {t.id in best ? <Stars n={starsOf(best[t.id])} className="mt-1.5" /> : <span className="mt-1.5 text-xs font-semibold leading-4 text-amber-800">처음 가면 +{NEW_BONUS}</span>}
            </span>
          </button>
        ))}
      </div>
      <StarCoins />
    </Modal>
  );
}

function Travel({ t, onExit, onAgain }: { t: Trip; onExit: () => void; onAgain: () => void }) {
  /** 0 is arriving, 1 the things that do not belong, then the questions. */
  const [at, setAt] = useState(0);
  const [misses, setMisses] = useState<number[]>([]);
  const [result, setResult] = useState<HistoryResult | null>(null);
  const setPanel = useStore((s) => s.setPanel);
  const total = t.questions.length + 2;
  const landmark = LANDMARKS.find((l) => l.id === t.landmark);

  // test hook, like the one in Player.tsx
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __trip: { id: t.id, at, trip: t } });
  }, [t, at]);

  const next = (n: number) => {
    const all = [...misses, n];
    setMisses(all);
    if (at + 1 < total) return setAt(at + 1);
    setResult(useHistory.getState().finishTrip(t.id, scoreOf(all)));
  };

  if (result)
    return (
      <Modal title="현재로 돌아왔어요!">
        <div className="rise">
          <ResultLine result={result}>{t.name}</ResultLine>
          <div className="mt-4 overflow-hidden rounded-2xl">
            <div className="flex items-center gap-4 px-5 py-4" style={sky(t)}>
              <span className="text-5xl leading-none">{t.emoji}</span>
              <span className="rounded-xl bg-white/90 px-3 py-1.5 text-sm font-bold text-ink">{t.when}</span>
            </div>
            <div className="bg-slate-100 px-4 py-2">
              <Say en={t.en} />
              <p className="pb-1 text-sm text-slate-600">{t.ko}</p>
            </div>
          </div>
          {landmark && (
            <button
              onClick={() => {
                setPanel(null);
                rideToLandmark(landmark);
              }}
              className="mt-3 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-slate-100 px-4 py-3 text-left font-bold text-ink transition hover:bg-slate-200"
            >
              <MapPin size={22} className="shrink-0 text-accent" /> {landmark.name} 보러 가기
            </button>
          )}
          <EndButtons back="다른 때로 가기" onBack={onExit} onAgain={onAgain} />
        </div>
      </Modal>
    );
  return (
    <Modal
      title={
        <BackTitle onBack={onExit} back="다른 때 고르기" count={`${at + 1}/${total}`}>
          {t.name}
        </BackTitle>
      }
    >
      <ProgressBar value={at / total} />
      {at === 0 && (
        <div className="mt-4 short:mt-2">
          <div className="flex h-36 items-center justify-center rounded-3xl text-7xl short:h-20 short:text-5xl" style={sky(t)}>
            {t.emoji}
          </div>
          <p className="mt-3 text-sm font-bold text-accent">
            {t.when} · {t.where}
          </p>
          <p className="mt-1 break-keep text-lg leading-relaxed text-ink short:text-base">{t.story}</p>
          <div className="mt-3 rounded-2xl bg-slate-100 px-4 py-1.5">
            <Say en={t.en} bar={false} />
            <p className="pb-1 text-sm text-slate-600">{t.ko}</p>
          </div>
          <Button onClick={() => setAt(1)} className={NEXT}>
            둘러보기
          </Button>
        </div>
      )}
      {at === 1 && <OddStep t={t} onNext={next} />}
      {at > 1 && <QuestionStep key={at} q={t.questions[at - 2]} last={at + 1 === total} onNext={next} />}
    </Modal>
  );
}

function OddStep({ t, onNext }: { t: Trip; onNext: (misses: number) => void }) {
  const [things] = useState(() => shuffle(t.things));
  const [seen, setSeen] = useState<string[]>([]);
  const { misses, verdict, answer } = useAnswer();
  const odds = things.filter((x) => x.odd);
  const found = odds.filter((x) => seen.includes(x.name)).length;
  const done = found === odds.length;
  return (
    <div className="mt-3 short:mt-2">
      <p className="break-keep font-bold text-ink">
        이때 아직 없던 물건 {odds.length}가지를 찾아요 <span className="font-semibold tabular-nums text-slate-600">({found}/{odds.length})</span>
      </p>
      <div className="mt-2 grid grid-cols-3 gap-2 short:grid-cols-6">
        {things.map((x) => {
          const open = seen.includes(x.name);
          return (
            <button
              key={x.name}
              data-odd={x.odd ? 1 : 0}
              disabled={open || done}
              onClick={() => {
                setSeen([...seen, x.name]);
                answer({ ok: !!x.odd, say: x.odd ? `찾았어요! ${x.note}` : `이건 이때 있었어요. ${x.note}` });
              }}
              className={`flex min-h-24 flex-col items-center justify-center rounded-2xl px-1 py-2 text-center transition short:min-h-20 ${open && x.odd ? "bg-emerald-700 text-white" : open ? "bg-slate-50 text-slate-500" : "bg-slate-100 text-ink enabled:hover:bg-slate-200"}`}
            >
              <span className="text-3xl leading-none">{x.emoji}</span>
              <span className="mt-1.5 break-keep text-sm font-semibold leading-tight">{x.name}</span>
            </button>
          );
        })}
      </div>
      <Feedback verdict={verdict} idle="수상한 물건을 눌러 보세요." />
      {done && (
        <Button onClick={() => onNext(misses)} className={NEXT}>
          다음
        </Button>
      )}
    </div>
  );
}

function QuestionStep({ q, last, onNext }: { q: Question; last: boolean; onNext: (misses: number) => void }) {
  const { misses, verdict, answer, done } = useAnswer();
  return (
    <div className="mt-4 short:mt-2">
      <p className="break-keep text-lg font-bold leading-snug text-ink">{q.q}</p>
      <Choices options={q.options} right={q.right} why={q.why} answer={answer} done={done} />
      {verdict && <Feedback verdict={verdict} idle="" />}
      {done && (
        <Button onClick={() => onNext(misses)} className={NEXT}>
          {last ? "현재로 돌아가기" : "다음"}
        </Button>
      )}
    </div>
  );
}
