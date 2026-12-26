"use client";

import { useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { blip } from "@/lib/ambient";
import { ANIMALS, type Animal, type AnimalKind } from "@/lib/animals";
import { shuffle } from "@/lib/games";
import { useReview } from "@/lib/review";
import { stopSpeaking } from "@/lib/speech";
import { CARD_REWARD, ZOO_CARDS, zooQuiz } from "@/lib/zooCards";
import { useZooNotes } from "@/lib/zooNotes";
import { ListenButtons, SayLine, useReader } from "./BooksPanel";
import { English } from "./Listen";
import { Button } from "./Modal";

const animal = (id: AnimalKind) => ANIMALS.find((a) => a.id === id)!;

/** One card at each pen, in the way of the picture books: hear the name, choose the picture, say a line. */
export function ObservationCard({ a }: { a: Animal }) {
  const card = ZOO_CARDS[a.id];
  const reader = useReader(0.8);
  const had = useZooNotes((s) => s.done.includes(a.id));
  const finish = useZooNotes((s) => s.finish);
  // 0 name, 1 picture, 2 say, 3 finished
  const [step, setStep] = useState(had ? 3 : 0);
  const [heard, setHeard] = useState(false);

  return (
    <section className="rounded-2xl border border-accent/40 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="font-bold text-ink">🔍 관찰 카드</h3>
        <span className="text-sm font-bold text-accent">{had ? "완성" : `+${CARD_REWARD}`}</span>
      </div>
      <ol className="space-y-2">
        <Step n={0} step={step} title="이름 듣기" note={a.en}>
          <p lang="en" className="mb-2 text-3xl font-extrabold text-ink">
            <English>{a.en}</English>
          </p>
          <ListenButtons
            text={a.en}
            cover
            reader={{
              at: reader.at,
              read: (text, slow) => {
                setHeard(true);
                reader.read(text, slow);
              },
            }}
          />
          <Button onClick={() => setStep(1)} disabled={!heard} className="mt-3 w-full">
            {heard ? "그림 고르기" : "먼저 이름을 들어 보세요"}
          </Button>
        </Step>
        <Step n={1} step={step} title="그림 고르기" note={card.clue.en}>
          <Pick a={a} reader={reader} onDone={() => setStep(2)} />
        </Step>
        <Step n={2} step={step} title="따라 말하기" note={card.say.en}>
          <SayLine
            line={card.say}
            n={0}
            of={1}
            reader={reader}
            endLabel="관찰 카드 완성"
            onNext={() => {
              stopSpeaking();
              finish(a.id);
              setStep(3);
            }}
          />
        </Step>
      </ol>
      {step === 3 && (
        <div className="mt-3 flex justify-end">
          <Button variant="ghost" onClick={() => setStep(0)}>
            다시 관찰하기
          </Button>
        </div>
      )}
    </section>
  );
}

function Step({ n, step, title, note, children }: { n: number; step: number; title: string; note: string; children: ReactNode }) {
  const done = step > n;
  return (
    <li aria-current={step === n ? "step" : undefined}>
      <div className="flex min-h-8 items-center gap-2">
        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done ? "bg-accent text-white" : step === n ? "bg-ink text-white" : "bg-slate-100 text-slate-600"}`}>
          {done ? <Check size={14} strokeWidth={3} /> : n + 1}
        </span>
        <span className={`shrink-0 font-semibold ${step >= n ? "text-ink" : "text-slate-600"}`}>{title}</span>
        {done && (
          <span lang="en" className="min-w-0 truncate text-sm text-slate-600">
            <English>{note}</English>
          </span>
        )}
      </div>
      {step === n && <div className="rise pb-2 pt-2">{children}</div>}
    </li>
  );
}

function Pick({ a, reader, onDone }: { a: Animal; reader: ReturnType<typeof useReader>; onDone: () => void }) {
  const card = ZOO_CARDS[a.id];
  const [options] = useState(() => shuffle([a.id, ...card.others]));
  const [tried, setTried] = useState<AnimalKind[]>([]);
  const done = tried.includes(a.id);
  const wrong = !done && tried.length ? animal(tried[tried.length - 1]) : null;
  const choose = (id: AnimalKind) => {
    if (done || tried.includes(id)) return;
    setTried([...tried, id]);
    if (id === a.id) return [523, 659, 784].forEach((f, i) => blip(f, 0.12, { when: i * 0.08, type: "triangle", gain: 0.1 }));
    blip(240, 0.22, { to: 170, type: "triangle", gain: 0.1 });
    if (!tried.length) useReview.getState().miss(zooQuiz(a.id, (x) => animal(x).name));
  };
  return (
    <div>
      <p lang="en" className="mb-2 text-lg font-bold text-ink">
        <English>{card.clue.en}</English>
      </p>
      <ListenButtons text={card.clue.en} reader={reader} cover />
      <div className="mt-3 grid grid-cols-4 gap-2">
        {options.map((id) => {
          const out = tried.includes(id) && id !== a.id;
          return (
            <button
              key={id}
              onClick={() => choose(id)}
              disabled={done || out}
              aria-label={animal(id).name}
              className={`flex aspect-square items-center justify-center rounded-2xl border-4 bg-slate-100 text-[clamp(2rem,10vw,3.5rem)] leading-none transition ${done && id === a.id ? "border-emerald-600 bg-emerald-50" : out ? "border-transparent opacity-40" : "border-transparent enabled:hover:border-accent"}`}
            >
              {animal(id).emoji}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-2 min-h-6 break-keep text-slate-700">
        {done ? card.clue.ko : wrong ? `${wrong.name} 그림이에요. 문장을 다시 들어 볼까요?` : null}
      </p>
      {done && (
        <Button onClick={onDone} className="mt-2 w-full">
          따라 말하기
        </Button>
      )}
    </div>
  );
}
