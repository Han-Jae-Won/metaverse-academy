"use client";

import { ANIMALS, ANIMAL_REWARD, ZOO_COMPLETE_REWARD } from "@/lib/animals";
import { speakEn } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { useZooNotes } from "@/lib/zooNotes";
import { Button, Modal, ProgressBar } from "./Modal";
import { ObservationCard } from "./ObservationCard";

/** Standing at a pen: the animal's English name, facts, two sentences, and the guide stamp. */
export function AnimalPanel({ id }: { id: string }) {
  const a = ANIMALS.find((x) => x.id === id);
  const got = useStore((s) => s.animals.includes(id));
  const collect = useStore((s) => s.collectAnimal);
  const setPanel = useStore((s) => s.setPanel);
  if (!a) return null;
  return (
    <Modal title={`${a.emoji} ${a.name}`}>
      <div className="space-y-4">
        <ObservationCard key={a.id} a={a} />
        <ul className="list-inside list-disc space-y-1 text-slate-700">
          {a.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <div className="rounded-2xl bg-sky-50 p-4">
          <h3 className="mb-2 font-bold text-sky-900">더 들어 봐요 (🔊 눌러서 듣기)</h3>
          <ul className="space-y-2">
            {a.sentences.map((p) => (
              <li key={p.en} className="flex items-start gap-3">
                <button onClick={() => speakEn(p.en)} className="mt-0.5 rounded-full bg-white px-2 py-1 text-sm shadow hover:bg-sky-100" aria-label="발음 듣기">
                  🔊
                </button>
                <div>
                  <div className="font-semibold text-slate-800">{p.en}</div>
                  <div className="text-sm text-slate-500">{p.ko}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Button variant="ghost" onClick={() => setPanel("zoobook")}>
            📖 도감 보기
          </Button>
          {got ? (
            <span className="font-semibold text-emerald-600">📖 도감에 있어요</span>
          ) : (
            <Button variant="success" onClick={() => collect(a.id, ANIMAL_REWARD, ANIMALS.length, ZOO_COMPLETE_REWARD)}>
              📖 도감에 등록 (+{ANIMAL_REWARD})
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}

/** The zoo guide: which animals you have met. Unmet ones show as silhouettes. */
export function ZooBookPanel() {
  const got = useStore((s) => s.animals);
  const noted = useZooNotes((s) => s.done);
  const setPanel = useStore((s) => s.setPanel);
  const n = ANIMALS.filter((a) => got.includes(a.id)).length;
  return (
    <Modal title="📖 동물 도감">
      <p className="mb-3 text-slate-600">
        울타리 앞 노란 원에 서서 동물을 만나고 도감에 등록해요. 모두 모으면 보너스 코인 {ZOO_COMPLETE_REWARD}개!
      </p>
      <div className="mb-4">
        <div className="mb-1 flex justify-between text-sm font-semibold text-slate-600">
          <span>모은 동물</span>
          <span>
            {n} / {ANIMALS.length} {n === ANIMALS.length && "🏆"}
          </span>
        </div>
        <ProgressBar value={n / ANIMALS.length} color="bg-emerald-500" />
        <p className="mt-2 text-sm font-semibold text-slate-600">
          🔍 관찰 카드 {noted.length} / {ANIMALS.length}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {ANIMALS.map((a) => {
          const has = got.includes(a.id);
          return (
            <button
              key={a.id}
              onClick={() => (has ? speakEn(a.en, 0.8) : setPanel(null))}
              className={`rounded-2xl border-2 p-3 text-center transition hover:scale-105 ${has ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-slate-100"}`}
            >
              <div className={`text-4xl ${has ? "" : "opacity-25 grayscale"}`}>{a.emoji}</div>
              <div className="mt-1 font-bold text-slate-800">{has ? a.name : "???"}</div>
              <div className="text-sm text-emerald-700">{has ? `🔊 ${a.en}` : "찾으러 가기"}</div>
              {noted.includes(a.id) && <div className="text-xs font-semibold text-slate-600">🔍 관찰 완성</div>}
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
