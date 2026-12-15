"use client";

import { LANDMARKS, LANDMARK_REWARD, REGIONS, viewPoint } from "@/lib/landmarks";
import { useStore } from "@/lib/store";
import { teleportRequest } from "@/components/scene/Player";
import { Button, Modal } from "./Modal";

function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

/** Quick travel menu: jump straight to a landmark. */
export function TravelPanel() {
  const stamps = useStore((s) => s.stamps);
  const setPanel = useStore((s) => s.setPanel);
  return (
    <Modal title="✈️ 관광 명소 가기">
      <p className="mb-4 text-slate-600">
        가고 싶은 명소를 고르면 바로 날아가요. 명소에서 여행 영어를 익히고 <b>여권 도장</b>을 받으면 코인 {LANDMARK_REWARD}개를 드려요.
      </p>
      <div className="space-y-4">
        {REGIONS.map((r) => {
          const list = LANDMARKS.filter((l) => l.region === r.id);
          const done = list.filter((l) => stamps.includes(l.id)).length;
          return (
            <section key={r.id} data-region={r.id}>
              <h3 className="mb-2 flex items-center justify-between font-bold text-slate-700">
                <span>
                  {r.emoji} {r.name}
                </span>
                <span className="text-xs font-medium text-slate-500">
                  {done} / {list.length} {done === list.length && "🏅"}
                </span>
              </h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {list.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      teleportRequest.current = viewPoint(l);
                      setPanel(null);
                    }}
                    className="rounded-2xl border-2 border-amber-100 bg-amber-50 p-3 text-left transition hover:scale-[1.02] hover:border-amber-300"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{l.emoji}</span>
                      <span className="text-xs">{stamps.includes(l.id) ? "🛂 완료" : "도장 아직"}</span>
                    </div>
                    <div className="mt-1 font-bold text-amber-900">{l.name}</div>
                    <div className="text-sm text-amber-800">
                      {l.flag} {l.city}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      <div className="mt-4 rounded-2xl bg-slate-50 p-3 text-center text-sm text-slate-600">
        여권 도장 {stamps.filter((s) => LANDMARKS.some((l) => l.id === s)).length} / {LANDMARKS.length}{" "}
        {LANDMARKS.every((l) => stamps.includes(l.id)) && "🌏 세계 일주 완료!"}
      </div>
    </Modal>
  );
}

/** What you see when you walk up to a landmark. */
export function LandmarkPanel({ id }: { id: string }) {
  const l = LANDMARKS.find((x) => x.id === id);
  const stamped = useStore((s) => s.stamps.includes(id));
  const stamp = useStore((s) => s.stamp);
  const setPanel = useStore((s) => s.setPanel);
  if (!l) return null;
  return (
    <Modal title={`${l.emoji} ${l.name}`}>
      <div className="space-y-4">
        <div className="text-sm font-semibold text-amber-700">
          {l.flag} {l.city}
        </div>
        <ul className="list-inside list-disc space-y-1 text-slate-700">
          {l.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <div className="rounded-2xl bg-sky-50 p-4">
          <h3 className="mb-2 font-bold text-sky-900">여기서 쓰는 여행 영어 (🔊 눌러서 듣기)</h3>
          <ul className="space-y-2">
            {l.phrases.map((p) => (
              <li key={p.en} className="flex items-start gap-3">
                <button onClick={() => speak(p.en)} className="mt-0.5 rounded-full bg-white px-2 py-1 text-sm shadow hover:bg-sky-100" aria-label="발음 듣기">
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
          <Button variant="ghost" onClick={() => setPanel("travel")}>
            ✈️ 다른 명소
          </Button>
          {stamped ? (
            <span className="font-semibold text-emerald-600">🛂 여권 도장 받았어요</span>
          ) : (
            <Button variant="success" onClick={() => stamp(l.id, LANDMARK_REWARD)}>
              🛂 여권 도장 받기 (+{LANDMARK_REWARD})
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
