"use client";

import { useState } from "react";
import { teleportRequest } from "@/components/scene/Player";
import { ANIMALS, ANIMAL_REWARD, HABITATS, ZOO_COMPLETE_REWARD, animalOf, penViewPoint, type Animal } from "@/lib/animals";
import { speakEn } from "@/lib/speech";
import { today, useStore } from "@/lib/store";
import { ALL_BABIES_BONUS, DIETS, FOODS, HUNGRY_BONUS, hasBaby, heartsOf, hungryOn } from "@/lib/zooKeeper";
import { fedToday, useZooNotes } from "@/lib/zooNotes";
import { FeedAnimal, Hearts } from "./FeedAnimal";
import { English, PhraseList } from "./Listen";
import { Button, Modal, ProgressBar } from "./Modal";
import { ObservationCard } from "./ObservationCard";

const goToPen = (a: Animal) => {
  useStore.getState().setPanel(null);
  teleportRequest.current = [...penViewPoint(a)];
};

type Tab = "about" | "feed" | "card";
const TABS: { id: Tab; label: string }[] = [
  { id: "about", label: "알아보기" },
  { id: "feed", label: "먹이 주기" },
  { id: "card", label: "관찰 카드" },
];

/** Standing at a pen: about the animal and its guide stamp, feeding it, and its observation card. */
export function AnimalPanel({ id }: { id: string }) {
  const a = animalOf(id);
  const got = useStore((s) => s.animals.includes(id));
  // the guide opens this window from anywhere, but you can only feed an animal you stand in front of
  const here = useStore((s) => s.nearby === `animal:${id}`);
  const [tab, setTab] = useState<Tab>(() => {
    const day = today();
    const waiting = hungryOn(day).some((h) => h === id) && !fedToday(useZooNotes.getState(), day).some((h) => h === id);
    return useStore.getState().animals.includes(id) && waiting ? "feed" : "about";
  });
  if (!a) return null;
  return (
    <Modal title={`${a.emoji} ${a.name}`}>
      <div role="tablist" className="mb-4 grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`min-h-11 rounded-xl px-1 text-sm font-bold transition ${tab === t.id ? "bg-white text-ink shadow-sm" : "text-slate-600 hover:text-ink"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "about" && <About a={a} got={got} />}
      {tab === "feed" &&
        (here ? (
          <FeedAnimal key={a.id} a={a} />
        ) : (
          <div className="rounded-2xl bg-amber-50 p-4">
            <p className="mb-3 break-keep text-slate-700">먹이는 울타리 앞에서 줄 수 있어요.</p>
            <Button onClick={() => goToPen(a)}>{a.name} 앞으로 가기</Button>
          </div>
        ))}
      {tab === "card" && <ObservationCard key={a.id} a={a} />}
    </Modal>
  );
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex gap-3 py-2.5">
    <dt className="w-16 shrink-0 text-sm font-semibold text-slate-600">{label}</dt>
    <dd className="min-w-0 break-keep text-slate-800">{children}</dd>
  </div>
);
const Say = ({ en, label }: { en: string; label?: string }) => (
  <button onClick={() => speakEn(en, 0.8)} aria-label={`${label ?? "영어로"} 듣기`} className="ml-1 rounded-full bg-sky-50 px-2.5 py-1 text-sm font-semibold text-sky-900 hover:bg-sky-100 pointer-coarse:min-h-11">
    🔊 <English>{en}</English>
  </button>
);

function About({ a, got }: { a: Animal; got: boolean }) {
  const collect = useStore((s) => s.collectAnimal);
  const setPanel = useStore((s) => s.setPanel);
  const met = useZooNotes((s) => hasBaby(s.feeds, a.id));
  const diet = DIETS[a.id];
  return (
    <div className="space-y-4">
      <dl className="divide-y divide-slate-200 border-y border-slate-200">
        <Row label="이름">
          {a.name} <Say en={a.en} label="영어 이름" />
        </Row>
        <Row label="사는 곳">{a.home}</Row>
        <Row label="먹이">
          {FOODS[diet.food].emoji} {FOODS[diet.food].ko}
          <span className="block text-sm text-slate-600">{diet.tip}</span>
        </Row>
        <Row label="소리">
          {a.sound.ko} <Say en={a.sound.line} label="울음소리 문장" />
          <span className="block text-sm text-slate-600">{a.sound.lineKo}</span>
        </Row>
        <Row label="아기">
          {met ? "🍼 " : ""}
          {a.baby.ko} <Say en={a.baby.en} label="아기 이름" />
        </Row>
      </dl>
      <ul className="list-inside list-disc space-y-1 break-keep text-slate-700">
        {a.facts.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <div className="rounded-2xl bg-sky-50 p-4">
        <h3 className="mb-2 font-bold text-sky-900">영어로 말해 봐요 (🔊 눌러서 듣기)</h3>
        <PhraseList items={a.sentences} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" onClick={() => setPanel("zoobook")}>
          📖 도감 보기
        </Button>
        {got ? (
          <span className="font-semibold text-emerald-700">📖 도감에 있어요</span>
        ) : (
          <Button variant="success" onClick={() => collect(a.id, ANIMAL_REWARD, ANIMALS.length, ZOO_COMPLETE_REWARD)}>
            📖 도감에 등록 (+{ANIMAL_REWARD})
          </Button>
        )}
      </div>
    </div>
  );
}

/** Today's hungry animals, with a way to walk straight to each. */
export function KeeperToday() {
  const day = today();
  const fed = useZooNotes((s) => fedToday(s, day));
  const list = hungryOn(day).map((id) => animalOf(id)!);
  const left = list.filter((a) => !fed.includes(a.id));
  return (
    <section className="rounded-2xl bg-amber-50 p-4">
      <div className="mb-2 flex flex-wrap justify-between gap-x-3">
        <h3 className="font-bold text-amber-950">🪣 오늘의 사육사</h3>
        <span className="text-sm font-semibold text-amber-900">{left.length ? `모두 돌보면 +${HUNGRY_BONUS}` : "모두 돌봤어요!"}</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {list.map((a) => {
          const ok = fed.includes(a.id);
          return (
            <button
              key={a.id}
              onClick={() => goToPen(a)}
              className="min-h-20 rounded-xl border-2 border-amber-200 bg-white p-2 text-sm font-bold text-slate-800 transition hover:border-amber-500"
            >
              <span className="block text-3xl">{a.emoji}</span>
              {a.name}
              <span className={`block text-xs font-semibold ${ok ? "text-emerald-700" : "text-amber-800"}`}>{ok ? "배불러요" : "배고파요"}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** The zoo guide: today's hungry animals, and which animals you have met. Tapping one you have not met walks you there. */
export function ZooBookPanel() {
  const got = useStore((s) => s.animals);
  const noted = useZooNotes((s) => s.done);
  const feeds = useZooNotes((s) => s.feeds);
  const setPanel = useStore((s) => s.setPanel);
  const n = ANIMALS.filter((a) => got.includes(a.id)).length;
  const babies = ANIMALS.filter((a) => hasBaby(feeds, a.id)).length;
  return (
    <Modal title="📖 동물 도감">
      <div className="space-y-5">
        <KeeperToday />
        <div>
          <div className="mb-1 flex justify-between text-sm font-semibold text-slate-700">
            <span>모은 동물</span>
            <span>
              {n} / {ANIMALS.length} {n === ANIMALS.length && "🏆"}
            </span>
          </div>
          <ProgressBar value={n / ANIMALS.length} color="bg-emerald-500" />
          <p className="mt-2 flex flex-wrap gap-x-4 text-sm font-semibold text-slate-600">
            <span>
              🔍 관찰 카드 {noted.length} / {ANIMALS.length}
            </span>
            <span>
              🍼 아기 동물 {babies} / {ANIMALS.length}
            </span>
          </p>
          <p className="mt-1 break-keep text-sm text-slate-600">
            도감을 모두 채우면 +{ZOO_COMPLETE_REWARD}, 아기 동물을 모두 만나면 +{ALL_BABIES_BONUS}
          </p>
        </div>
        {HABITATS.map((h) => (
          <section key={h.id}>
            <h3 className="mb-2 font-bold text-ink">
              {h.emoji} {h.name}
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {ANIMALS.filter((a) => a.habitat === h.id).map((a) => {
                const has = got.includes(a.id);
                return (
                  <button
                    key={a.id}
                    onClick={() => (has ? setPanel(`animal:${a.id}`) : goToPen(a))}
                    className={`flex items-center gap-2.5 rounded-2xl border-2 p-2.5 text-left transition hover:border-emerald-500 ${has ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-slate-100"}`}
                  >
                    <span className={`text-4xl ${has ? "" : "opacity-30 grayscale"}`}>{a.emoji}</span>
                    <span className="min-w-0">
                      <span className="block font-bold text-slate-800">{has ? a.name : "???"}</span>
                      <span className="block truncate text-sm text-slate-600">{has ? <English>{a.en}</English> : "찾으러 가기"}</span>
                      {has && (
                        <span className="block text-xs">
                          <Hearts n={heartsOf(feeds, a.id)} />
                          {hasBaby(feeds, a.id) && " 🍼"}
                          {noted.includes(a.id) && " 🔍"}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </Modal>
  );
}
