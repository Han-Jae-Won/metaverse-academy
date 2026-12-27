"use client";

import { useState } from "react";
import { ArrowLeft, Check, Volume2 } from "lucide-react";
import { rideToLandmark } from "@/components/scene/Trip";
import { blip } from "@/lib/ambient";
import {
  FESTIVALS,
  PIECES,
  PIECE_REWARD,
  QUIZ_COINS,
  QUIZ_LENGTH,
  STAMPS_FOR_GIFT,
  daysLeft,
  daysUntil,
  festivalOn,
  newQuiz,
  nextFestival,
  periodKo,
  type Festival,
} from "@/lib/festival";
import { costumesOf, foundToday, giftOf, shownFestival, stampedToday, stampsNow, useFestival } from "@/lib/festivalNotes";
import { LANDMARKS } from "@/lib/landmarks";
import type { ShopItem } from "@/lib/shop";
import { speakEn } from "@/lib/speech";
import { today, useStore } from "@/lib/store";
import { BuyConfirm } from "./BuyConfirm";
import { English, ListenBar } from "./Listen";
import { Button, Modal } from "./Modal";

/** The festival ground: today's words and quiz, stamps, limited costumes, and what comes next. */
export function FestivalPanel() {
  const [quiz, setQuiz] = useState(false);
  const day = today();
  const on = festivalOn(day);
  const f = shownFestival();
  if (on && quiz) return <WordQuiz f={on} onExit={() => setQuiz(false)} />;
  if (!f) return <Closed day={day} />;
  const live = on?.id === f.id;
  return (
    <Modal title={`${f.emoji} ${f.name}`}>
      <div className="space-y-6">
        <section>
          <p className="break-keep text-slate-600">{f.intro}</p>
          <p className="mt-2 text-sm font-bold text-accent">
            {live ? `${periodKo(f)} · ${daysLeft(f, day) ? `${daysLeft(f, day)}일 남았어요` : "오늘이 마지막 날이에요"}` : `미리 보기예요. ${periodKo(f)}에 열려요`}
          </p>
        </section>
        <Words f={f} live={live} onQuiz={() => setQuiz(true)} />
        <Costumes f={f} live={live} />
        <Places f={f} />
        <Calendar day={day} />
      </div>
    </Modal>
  );
}

const H = ({ children }: { children: React.ReactNode }) => <h3 className="mb-2 font-bold text-ink">{children}</h3>;

function Words({ f, live, onQuiz }: { f: Festival; live: boolean; onQuiz: () => void }) {
  const found = useFestival(foundToday);
  const got = live ? found : [];
  const stamps = useFestival(stampsNow).length;
  const stamped = useFestival(stampedToday);
  const [heard, setHeard] = useState<number | null>(null);
  const word = heard === null ? null : f.words[heard];
  const left = PIECES - got.length;
  return (
    <section>
      <H>
        오늘 찾은 낱말 {got.length}/{PIECES}
      </H>
      <p className="mb-3 break-keep text-sm text-slate-600">
        마을 잔디밭의 빛기둥을 따라가면 {f.piece}이 있어요. 하나에 낱말 하나와 코인 {PIECE_REWARD}개를 받고, 날마다 자리가 바뀌어요.
      </p>
      <div className="grid grid-cols-4 gap-2">
        {f.words.map((w, i) =>
          got.includes(i) ? (
            <button
              key={w.en}
              onClick={() => {
                setHeard(i);
                speakEn(`${w.en}. ${w.line}`);
              }}
              aria-pressed={heard === i}
              className={`flex min-h-20 flex-col items-center justify-center rounded-2xl border-2 px-1 py-2 text-center transition ${heard === i ? "border-accent bg-accent/10" : "border-slate-200 bg-white hover:border-slate-300"}`}
            >
              <span className="text-2xl leading-tight">{w.emoji}</span>
              <span className="mt-0.5 break-keep text-[13px] font-bold leading-tight text-ink">
                <English>{w.en}</English>
              </span>
              <span className="text-xs text-slate-600">{w.ko}</span>
            </button>
          ) : (
            <div key={w.en} aria-label="아직 못 찾은 낱말" className="flex min-h-20 items-center justify-center rounded-2xl bg-slate-100 text-xl font-bold text-slate-400">
              ?
            </div>
          ),
        )}
      </div>
      {word ? (
        <div className="mt-3 rounded-2xl bg-slate-50 p-3.5">
          <p className="font-semibold text-ink">
            <English>{word.line}</English>
          </p>
          <p className="mb-2 text-sm text-slate-600">{word.lineKo}</p>
          <ListenBar text={`${word.en}. ${word.line}`} />
        </div>
      ) : (
        got.length > 0 && <p className="mt-2 text-sm text-slate-600">낱말을 누르면 소리와 문장을 들려줘요.</p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-slate-50 p-3.5">
        <div className="flex gap-1.5" role="img" aria-label={`축제 도장 ${stamps}개`}>
          {Array.from({ length: STAMPS_FOR_GIFT }).map((_, i) => (
            <span
              key={i}
              className={`flex h-11 w-11 items-center justify-center rounded-full text-xl ${live && i < stamps ? "stamp-in -rotate-6 border-[3px] border-double border-accent" : "border-2 border-dashed border-slate-300"}`}
            >
              {live && i < stamps ? f.emoji : ""}
            </span>
          ))}
        </div>
        <p className="min-w-40 flex-1 break-keep text-sm text-slate-600">
          낱말 퀴즈를 풀면 하루에 도장 하나와 코인 {QUIZ_COINS}개. 도장 {STAMPS_FOR_GIFT}개를 모으면 받는 선물: {giftOf(f.id).name}
        </p>
        <Button onClick={onQuiz} disabled={!live || left > 0 || stamped} className="max-sm:w-full">
          {stamped ? "오늘 도장 받음" : left > 0 ? `${live ? left : PIECES}개 더 찾으면 퀴즈` : "낱말 퀴즈 풀기"}
        </Button>
      </div>
    </section>
  );
}

function Costumes({ f, live }: { f: Festival; live: boolean }) {
  const owned = useStore((s) => s.owned);
  const coins = useStore((s) => s.coins);
  const hat = useStore((s) => s.hat);
  const look = useStore((s) => s.look);
  const [asking, setAsking] = useState<ShopItem | null>(null);
  const isOn = (i: ShopItem) => (i.kind === "hat" ? hat === i.hat : i.kind !== "color" && i.kind !== "emote" && look[i.kind] === i.value);
  const wear = (i: ShopItem) => {
    const s = useStore.getState();
    if (i.kind === "hat") s.setHat(isOn(i) ? "none" : i.hat);
    else if (i.kind !== "color" && i.kind !== "emote") s.setLook(i.kind, isOn(i) ? "" : i.value);
  };
  return (
    <section>
      <H>축제 때만 나오는 꾸미기</H>
      <div className="grid grid-cols-3 gap-2">
        {costumesOf(f.id).map((i) => {
          const has = owned.includes(i.id);
          const worn = has && isOn(i);
          return (
            <button
              key={i.id}
              data-costume={i.id}
              onClick={() => (has ? wear(i) : setAsking(i))}
              disabled={!has && (!!i.gift || !live)}
              className={`flex min-h-28 flex-col items-center justify-center rounded-2xl border-2 px-1.5 py-3 text-center transition ${worn ? "border-emerald-500 bg-emerald-50" : "border-slate-200 bg-white enabled:hover:border-slate-300"}`}
            >
              <span className="text-3xl leading-tight">{i.emoji}</span>
              <span className="mt-1 break-keep text-sm font-bold leading-tight text-ink">{i.name}</span>
              <span className={`mt-1 text-xs font-semibold ${worn ? "text-emerald-700" : has ? "text-sky-700" : i.gift ? "text-slate-600" : "text-amber-700"}`}>
                {worn ? "착용 중" : has ? "누르면 착용" : i.gift ? `도장 ${STAMPS_FOR_GIFT}개 선물` : `🪙 ${i.price}`}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 break-keep text-sm text-slate-600">축제가 끝나면 살 수 없지만, 가진 것은 언제든 입을 수 있어요.</p>
      {asking && (
        <BuyConfirm
          emoji={asking.emoji}
          name={asking.name}
          price={asking.price}
          coins={coins}
          onCancel={() => setAsking(null)}
          onBuy={() => {
            setAsking(null);
            if (!useStore.getState().buy(asking.id, asking.price)) return;
            useStore.getState().showToast(`${asking.emoji} ${asking.name} 구입 완료!`);
            wear(asking);
          }}
        />
      )}
    </section>
  );
}

function Places({ f }: { f: Festival }) {
  const setPanel = useStore((s) => s.setPanel);
  return (
    <section>
      <H>이 계절에 가 볼 명소</H>
      <div className="space-y-2">
        {f.places.map((p) => {
          const l = LANDMARKS.find((x) => x.id === p.id)!;
          return (
            <button
              key={p.id}
              onClick={() => {
                setPanel(null);
                rideToLandmark(l);
              }}
              className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-slate-50 px-4 py-2 text-left hover:bg-slate-100"
            >
              <span className="text-2xl">{l.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-ink">{l.name}</span>
                <span className="block break-keep text-sm text-slate-600">{p.look}</span>
              </span>
              <span className="shrink-0 text-sm font-bold text-accent">가기</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Calendar({ day }: { day: string }) {
  const on = festivalOn(day);
  const owned = useStore((s) => s.owned);
  return (
    <section>
      <H>축제 달력</H>
      <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
        {FESTIVALS.map((f) => {
          const all = costumesOf(f.id);
          return (
            <li key={f.id} className="flex items-center gap-3 px-4 py-3">
              <span className="text-2xl">{f.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-ink">{f.name}</span>
                <span className="block text-sm text-slate-600">
                  {periodKo(f)} · 꾸미기 {all.filter((i) => owned.includes(i.id)).length}/{all.length}
                </span>
              </span>
              <span className="shrink-0 text-sm font-bold text-accent">{on?.id === f.id ? "지금 열려요" : `${daysUntil(f, day)}일 뒤`}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Between festivals. */
function Closed({ day }: { day: string }) {
  const next = nextFestival(day);
  const setPanel = useStore((s) => s.setPanel);
  return (
    <Modal title="🎪 축제 마당">
      <div className="space-y-6">
        <p className="break-keep text-slate-600">
          지금은 다음 축제를 준비하고 있어요. <b className="text-ink">{next.name}</b>가 {daysUntil(next, day)}일 뒤에 열려요.
        </p>
        <Calendar day={day} />
        <Button onClick={() => setPanel(null)}>마을로</Button>
      </div>
    </Modal>
  );
}

const good = () => [523, 659, 784].forEach((x, i) => blip(x, 0.12, { when: i * 0.08, type: "triangle", gain: 0.1 }));
const bad = () => blip(240, 0.22, { to: 170, type: "triangle", gain: 0.1 });

/** Hear a word found today and pick what it means. Wrong picks can be tried again. */
function WordQuiz({ f, onExit }: { f: Festival; onExit: () => void }) {
  const [questions] = useState(() => newQuiz(f));
  const [at, setAt] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  const q = questions[at];
  const last = at === QUIZ_LENGTH - 1;

  const pick = (ko: string) => {
    if (ko !== q.word.ko) {
      bad();
      return setWrong([...wrong, ko]);
    }
    good();
    setRight(true);
    if (last) useFestival.getState().passQuiz();
  };
  const next = () => {
    if (last) return onExit();
    setAt(at + 1);
    setWrong([]);
    setRight(false);
  };
  return (
    <Modal title={`${f.emoji} 축제 낱말 퀴즈`}>
      <div className="mb-4 flex items-center justify-between">
        <button onClick={onExit} className="-ml-2 flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">
          <ArrowLeft size={17} /> 축제 마당
        </button>
        <span className="text-sm font-bold tabular-nums text-slate-600">
          {at + 1} / {QUIZ_LENGTH}
        </span>
      </div>
      <div className="rounded-2xl bg-slate-50 p-4 text-center">
        <button onClick={() => speakEn(q.word.en)} className="inline-flex min-h-12 items-center gap-2 rounded-xl px-3 text-2xl font-extrabold text-ink hover:bg-slate-200">
          <Volume2 className="shrink-0 text-accent" aria-label="발음 듣기" /> <English>{q.word.en}</English>
        </button>
        <ListenBar text={q.word.en} className="mt-1 justify-center" />
      </div>
      <p className="mb-2 mt-4 font-bold text-ink">무슨 뜻일까요?</p>
      <div className="grid gap-2">
        {q.choices.map((ko) => {
          const answer = right && ko === q.word.ko;
          const missed = wrong.includes(ko);
          return (
            <button
              key={ko}
              data-choice={ko}
              onClick={() => pick(ko)}
              disabled={right || missed}
              className={`flex min-h-14 items-center justify-between rounded-2xl border-2 px-4 text-left text-lg font-bold transition ${answer ? "border-emerald-500 bg-emerald-50 text-emerald-900" : missed ? "border-slate-100 bg-slate-50 text-slate-400" : "border-slate-200 bg-white text-ink enabled:hover:border-slate-300"}`}
            >
              {ko} {answer && <Check className="text-emerald-600" />}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-3 min-h-12 break-keep text-[15px] text-slate-600">
        {right ? (
          <>
            {q.word.emoji} <English>{q.word.line}</English> {q.word.lineKo}
          </>
        ) : wrong.length ? (
          "아쉬워요. 소리를 다시 듣고 골라 보세요."
        ) : (
          ""
        )}
      </p>
      <Button onClick={next} disabled={!right} className="w-full">
        {last ? "도장 보러 가기" : "다음 낱말"}
      </Button>
    </Modal>
  );
}
