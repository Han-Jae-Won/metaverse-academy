"use client";

import { useState } from "react";
import { Minus } from "lucide-react";
import { blip } from "@/lib/ambient";
import type { Animal } from "@/lib/animals";
import { josa } from "@/lib/labScience";
import { speakEn } from "@/lib/speech";
import { today, useStore } from "@/lib/store";
import { BABY_REWARD, DIETS, FEED_REWARD, FOODS, HEARTS, MOST_PIECES, checkBucket, heartsOf, hungryOn, orderOf, type Bucket, type FoodId } from "@/lib/zooKeeper";
import { fedToday, useZooNotes } from "@/lib/zooNotes";
import { English, ListenBar } from "./Listen";
import { Button } from "./Modal";

export function Hearts({ n }: { n: number }) {
  return (
    <span role="img" aria-label={`친한 정도 ${HEARTS}칸 가운데 ${n}칸`} className="whitespace-nowrap">
      {"💚".repeat(n)}
      <span className="opacity-30 grayscale">{"💚".repeat(HEARTS - n)}</span>
    </span>
  );
}

const SAY = {
  empty: "먹이를 눌러 양동이에 담아 주세요.",
  food: "다른 먹이를 달래요. 다시 들어 볼까요?",
  more: "조금 모자라요. 몇 개를 달라고 했는지 다시 들어 보세요.",
  fewer: "너무 많아요. 몇 개를 달라고 했는지 다시 들어 보세요.",
};

/** The animal orders in English; you fill the bucket. Once it is right the window closes, so you can watch it eat. */
export function FeedAnimal({ a }: { a: Animal }) {
  const [day] = useState(today);
  const order = orderOf(a.id, day);
  const hearts = useZooNotes((s) => heartsOf(s.feeds, a.id));
  const fed = useZooNotes((s) => fedToday(s, day).includes(a.id));
  const feed = useZooNotes((s) => s.feed);
  const setPanel = useStore((s) => s.setPanel);
  const [bucket, setBucket] = useState<Bucket>(null);
  const [said, setSaid] = useState("");
  const [showKo, setShowKo] = useState(false);
  const hungry = hungryOn(day).includes(a.id);

  const add = (food: FoodId) => {
    setSaid("");
    blip(420, 0.08, { type: "triangle", gain: 0.08 });
    setBucket((b) => (b?.food === food ? { food, count: Math.min(MOST_PIECES, b.count + 1) } : { food, count: 1 }));
  };
  const give = () => {
    const r = checkBucket(order, bucket);
    if (r !== "right") {
      setSaid(SAY[r]);
      if (r === "empty") return;
      blip(240, 0.22, { to: 170, type: "triangle", gain: 0.1 });
      speakEn(order.en, 0.75);
      return;
    }
    [523, 659, 784].forEach((f, i) => blip(f, 0.12, { when: i * 0.08, type: "triangle", gain: 0.1 }));
    feed(a.id);
    speakEn("Yum! Thank you!", 0.95);
    setPanel(null);
  };

  const status = (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm font-semibold text-slate-700">
      <span>
        친한 정도 <Hearts n={hearts} />
      </span>
      <span>{hearts >= HEARTS ? `🍼 ${josa(a.baby.ko, "과", "와")} 함께 살아요` : `${HEARTS - hearts}번 더 돌보면 ${josa(a.baby.ko, "을", "를")} 만나요 (+${BABY_REWARD})`}</span>
    </div>
  );

  if (fed)
    return (
      <div className="space-y-3">
        <div className="rounded-2xl bg-emerald-50 p-4">
          <p className="font-bold text-emerald-900">오늘은 배부르게 먹었어요. 내일 또 만나요!</p>
          <p className="mt-1 break-keep text-sm text-slate-700">{DIETS[a.id].tip}</p>
        </div>
        {status}
      </div>
    );

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-900">{hungry ? `배고픈 ${a.name}의 주문이에요 (+${FEED_REWARD})` : `${a.name}에게 간식을 줘 볼까요?`}</p>
        <p className="mt-1 text-xl font-extrabold text-ink">
          <English>{order.en}</English>
        </p>
        {showKo && <p className="mt-0.5 text-sm text-slate-700">{order.ko}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={() => speakEn(order.en, 0.85)}>🔊 주문 듣기</Button>
          <Button variant="ghost" className="bg-white" onClick={() => setShowKo(!showKo)}>
            {showKo ? "뜻 가리기" : "뜻 보기"}
          </Button>
        </div>
        <ListenBar text={order.en} className="mt-2" />
      </div>

      <div className="grid grid-cols-3 gap-2">
        {order.choices.map((f) => (
          <button
            key={f}
            onClick={() => add(f)}
            className="min-h-20 break-keep rounded-2xl border-2 border-slate-200 bg-white p-2 text-sm font-bold text-slate-700 transition hover:border-amber-400 active:scale-95"
          >
            <span className="block text-3xl">{FOODS[f].emoji}</span>
            {FOODS[f].ko}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 p-2 pl-3">
        <span className="text-2xl" aria-hidden>
          🪣
        </span>
        <span className="min-h-9 min-w-0 flex-1 text-2xl leading-9 max-sm:text-xl max-sm:leading-9" aria-live="polite" aria-label={bucket ? `양동이에 ${FOODS[bucket.food].ko} ${bucket.count}` : "빈 양동이"}>
          {bucket ? FOODS[bucket.food].emoji.repeat(bucket.count) : <span className="text-sm text-slate-600">먹이를 누르면 하나씩 담겨요</span>}
        </span>
        <button
          onClick={() => setBucket((b) => (b && b.count > 1 ? { ...b, count: b.count - 1 } : null))}
          disabled={!bucket}
          aria-label="하나 빼기"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 disabled:opacity-40"
        >
          <Minus size={18} />
        </button>
        <Button variant="success" onClick={give} className="shrink-0">
          주기
        </Button>
      </div>
      <p role="status" className="min-h-5 break-keep text-center text-sm font-semibold text-amber-900">
        {said}
      </p>
      {status}
    </div>
  );
}
