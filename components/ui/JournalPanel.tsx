"use client";

import { useState } from "react";
import { Shuffle, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { Tabs } from "./MeditationPanels";
import { MindWalk } from "./MindWalk";
import { Button, Modal } from "./Modal";
import { MoodWeather } from "./MoodWeather";

const PROMPTS = ["오늘 고마웠던 사람", "오늘 즐거웠던 순간", "나 자신에게 고마운 점"];

export function JournalPanel() {
  const [tab, setTab] = useState<"walk" | "journal" | "mood">("walk");
  return (
    <Modal title="📝 감사 일기 정자">
      <Tabs
        tabs={[
          ["walk", "마음 산책"],
          ["journal", "감사 일기"],
          ["mood", "마음 날씨"],
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "walk" ? <MindWalk /> : tab === "journal" ? <Journal /> : <MoodWeather />}
    </Modal>
  );
}

const SHOWN = 7;

function Journal() {
  const journal = useStore((s) => s.journal);
  const add = useStore((s) => s.addJournal);
  const remove = useStore((s) => s.removeJournal);
  const [items, setItems] = useState(["", "", ""]);
  const [all, setAll] = useState(false);
  const [asking, setAsking] = useState<number | null>(null);
  const [memory, setMemory] = useState<{ date: string; item: string } | null>(null);
  const filled = items.map((x) => x.trim()).filter(Boolean);
  // a removed page of today is kept empty; `index` is its place in the whole journal
  const pages = journal.map((j, index) => ({ ...j, index })).filter((j) => j.items.length);
  const lines = pages.flatMap((j) => j.items.map((item) => ({ date: j.date, item })));

  const recall = () => {
    const others = lines.filter((l) => l.item !== memory?.item || l.date !== memory?.date);
    const pick = others.length ? others : lines;
    setMemory(pick[Math.floor(Math.random() * pick.length)]);
  };

  return (
    <div className="space-y-4">
      <p className="break-keep text-slate-600">오늘 고마운 일을 세 가지까지 적어 보세요. 이 기기에만 저장되고 다른 사람은 볼 수 없어요.</p>
      <div className="space-y-2">
        {items.map((v, i) => (
          <input
            key={i}
            value={v}
            maxLength={80}
            onChange={(e) => setItems(items.map((x, j) => (j === i ? e.target.value : x)))}
            placeholder={PROMPTS[i]}
            aria-label={PROMPTS[i]}
            className="w-full rounded-xl border-2 border-slate-200 px-3 py-2.5 text-base outline-none focus:border-accent"
          />
        ))}
      </div>
      <div className="text-center">
        <Button
          disabled={!filled.length}
          onClick={() => {
            add(filled);
            setItems(["", "", ""]);
            setAsking(null);
          }}
        >
          저장하기
        </Button>
        <p className="mt-1.5 text-sm text-slate-600">하루 첫 일기에 코인 5개</p>
      </div>
      {lines.length > 2 && (
        <section className="rounded-2xl bg-accent/10 p-4 text-center">
          {memory && (
            <p key={`${memory.date}${memory.item}`} className="rise mb-3 break-words text-lg font-semibold text-ink">
              {memory.item}
              <span className="mt-0.5 block text-sm font-normal text-slate-600">{memory.date}</span>
            </p>
          )}
          <Button variant="ghost" onClick={recall} className="inline-flex items-center gap-2 !bg-white">
            <Shuffle size={17} /> 고마웠던 일 하나 꺼내 보기
          </Button>
        </section>
      )}
      {pages.length > 0 && (
        <section>
          <ul className="divide-y divide-slate-100">
            {(all ? pages : pages.slice(0, SHOWN)).map((j) => (
              <li key={`${j.date}-${journal.length - j.index}`} className="flex items-start gap-2 py-2">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-500">{j.date}</div>
                  {j.items.map((it, n) => (
                    <p key={n} className="break-words text-slate-800">
                      {it}
                    </p>
                  ))}
                </div>
                {asking === j.index ? (
                  <button
                    onClick={() => {
                      remove(j.index);
                      setAsking(null);
                      setMemory(null);
                    }}
                    className="min-h-11 shrink-0 rounded-xl bg-rose-700 px-3 text-sm font-semibold text-white"
                  >
                    정말 지우기
                  </button>
                ) : (
                  <button onClick={() => setAsking(j.index)} aria-label={`${j.date} 일기 지우기`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                    <Trash2 size={17} />
                  </button>
                )}
              </li>
            ))}
          </ul>
          {!all && pages.length > SHOWN && (
            <Button variant="ghost" onClick={() => setAll(true)} className="mt-2 w-full">
              지난 일기 모두 보기 ({pages.length})
            </Button>
          )}
        </section>
      )}
    </div>
  );
}
