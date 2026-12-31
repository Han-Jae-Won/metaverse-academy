"use client";

import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  LANDMARKS,
  LANDMARK_REWARD,
  REGIONS,
} from "@/lib/landmarks";
import { useStore } from "@/lib/store";
import { rideHome, rideToDino, rideToPark, rideToLandmark, useTrip } from "@/components/scene/Trip";
import { takePhoto } from "@/components/scene/PhotoBooth";
import { useAdventure } from "@/lib/adventure";
import { LandmarkQuiz } from "./LandmarkQuiz";
import { InkStamp } from "./PassportPanel";
import { FieldMission, FieldMissionCard } from "./FieldMission";
import { FIELD_MISSIONS, FIELD_REWARD } from "@/lib/fieldMissions";
import { myPos } from "@/lib/multiplayer";
import { RIDES, modeBetween, modeWith, zoneAt, zoneOf, type Craft, type TripMode } from "@/lib/world/map";
import { WalkList, WalkStrip } from "./Walks";
import { CountryLinks, TripStrip } from "./TripStrip";
import { TrainPlayCard, TrainPlay } from "./TrainPlayCard";
import { Button, Modal } from "./Modal";
import { PICKED, PickedMark } from "./Picked";
import { driveFromParking } from "@/components/scene/MyCar";
import { RidePicker } from "./RidePicker";
import { PhraseList } from "./Listen";

const CRAFTS: { id: Craft | null; emoji: string; name: string; hint: string }[] = [
  { id: null, emoji: "🧭", name: "추천", hint: "아시아와 유럽은 바다 위 기차로, 더 먼 대륙은 비행기로 가요." },
  { id: "ship", ...RIDES.ship, hint: "부두 앞바다에서 배를 타고 바다를 건너 섬 해안으로 가요. 같은 섬 안에서는 자동차로 가요." },
  { id: "plane", ...RIDES.plane, hint: "공항 활주로에서 떠올라요. 같은 섬 안에서는 자동차로 가요." },
  { id: "heli", ...RIDES.heli, hint: "지금 있는 곳에서 바로 떠올라 명소 앞에 내려요." },
  { id: "balloon", ...RIDES.balloon, hint: "천천히 떠가며 바다와 섬을 내려다봐요." },
];
const TITLE = { travel: "✈️ 세계 명소 가기", station: "🚆 기차역", airport: "✈️ 공항" };

/** Choose a landmark to ride to. A station lists train trips first, an airport flights. */
export function TravelPanel({ via }: { via: "travel" | "station" | "airport" }) {
  // the panel covers the screen, so where you are does not change while it is open
  const [here] = useState(() => zoneAt(myPos.x, myPos.z).id);
  const first: TripMode | null = via === "station" ? "train" : via === "airport" ? "plane" : null;
  const [craft, setCraft] = useState<Craft | null>(() => (via === "station" ? null : useTrip.getState().craft ?? (via === "airport" ? "plane" : null)));
  const regions = [...REGIONS];
  if (first) regions.sort((a, b) => Number(modeBetween(here, b.id) === first) - Number(modeBetween(here, a.id) === first));
  const stamps = useStore((s) => s.stamps);
  const setPanel = useStore((s) => s.setPanel);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(regions[0].id);
  const query = q.trim();
  const homeMode = modeWith(craft, here, "village");
  const dinoMode = RIDES[modeWith(craft, here, "dino")];
  const match = (l: (typeof LANDMARKS)[number]) =>
    !query || `${l.name} ${l.city}`.includes(query);
  const leave = (ride: () => void) => {
    setPanel(null);
    useTrip.setState({ craft });
    ride();
  };
  const go = (l: (typeof LANDMARKS)[number]) => leave(() => rideToLandmark(l));
  const [driving, setDriving] = useState(false);
  if (driving) return <TrainPlay onBack={() => setDriving(false)} />;
  return (
    <Modal title={TITLE[via]}>
      <p className="mb-4 text-slate-600">
        명소에서 여행 영어를 익히고 퀴즈를 맞히면 <b>여권 도장</b>과 코인 {LANDMARK_REWARD}개를 드려요.
      </p>
      <section className="mb-4">
        <h3 className="mb-2 font-bold text-ink">무엇을 타고 갈까요?</h3>
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2" role="radiogroup" aria-label="탈것 고르기">
          {CRAFTS.map((c) => (
            <button
              key={c.name}
              role="radio"
              aria-checked={craft === c.id}
              onClick={() => setCraft(c.id)}
              className={`relative flex min-h-16 flex-col items-center justify-center rounded-2xl border-2 px-1 py-2 text-xs font-bold transition sm:text-sm ${craft === c.id ? PICKED : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"}`}
            >
              {craft === c.id && <PickedMark />}
              <span className="text-2xl leading-tight">{c.emoji}</span>
              {c.name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-slate-600">{CRAFTS.find((c) => c.id === craft)!.hint}</p>
      </section>
      {(craft === null || craft === "plane" || craft === "ship") && (
        <RidePicker trains={craft === null} ships={craft === "ship"} />
      )}
      {here === "village" && !query && (
        <button
          onClick={() => leave(driveFromParking)}
          className="mb-3 flex min-h-12 w-full items-center justify-between rounded-2xl bg-sky-100/90 px-4 py-3 text-left font-bold text-sky-950 hover:bg-sky-200/90"
        >
          <span>🚗 마을에서 직접 운전하기</span>
          <span className="text-sm font-medium text-sky-900">고른 자동차로 마을 한 바퀴</span>
        </button>
      )}
      {here !== "village" && (
        <button
          onClick={() => leave(rideHome)}
          className="mb-4 flex min-h-12 w-full items-center justify-between rounded-2xl bg-accent px-4 py-3 text-left font-bold text-white hover:brightness-110"
        >
          <span>🏡 마을로 돌아가기</span>
          <span className="text-sm font-medium">
            {homeMode === "car" ? "다리 건너 바로" : `${zoneOf(here).name}에서 ${RIDES[homeMode].name}로`}
          </span>
        </button>
      )}
      {here !== "dino" && !query && (
        <button
          onClick={() => leave(rideToDino)}
          className="mb-3 flex min-h-12 w-full items-center justify-between rounded-2xl bg-amber-100/90 px-4 py-3 text-left font-bold text-amber-950 hover:bg-amber-200/90"
        >
          <span>🦖 공룡섬 가기</span>
          <span className="text-sm font-medium text-amber-900">
            공룡 17종 · 알 부화 · 화석 발굴 · {dinoMode.emoji} {dinoMode.name}
          </span>
        </button>
      )}
      {here !== "park" && !query && (
        <button
          onClick={() => leave(rideToPark)}
          className="mb-4 flex min-h-12 w-full items-center justify-between rounded-2xl bg-slate-100 px-4 py-3 text-left font-bold text-ink hover:bg-slate-200"
        >
          <span>⛳ 놀이섬 가기</span>
          <span className="text-sm font-medium text-slate-600">파크 골프, 축구, 트램펄린, 미로</span>
        </button>
      )}
      {!query && via === "station" && (
        <div className="mb-4">
          <TrainPlayCard onStart={() => setDriving(true)} />
        </div>
      )}
      {!query && (
        <details className="group mb-4 rounded-2xl border border-slate-200 p-4">
          <summary className="flex min-h-7 cursor-pointer list-none items-center justify-between gap-2 font-bold text-ink">
            <span>🥾 주제별 산책 코스 6개</span>
            <ChevronDown size={18} className="shrink-0 text-slate-500 transition group-open:rotate-180" />
          </summary>
          <div className="mt-3">
            <WalkList onGo={go} />
          </div>
        </details>
      )}
      {!query && <FieldMissionList onGo={go} />}
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="명소나 나라 이름으로 찾기 (예: 파리, 폭포)"
        className="mb-3 w-full rounded-xl border-2 border-slate-200 px-3 py-2 outline-none focus:border-accent"
      />
      <div className="space-y-2">
        {regions.map((r) => {
          const all = LANDMARKS.filter((l) => l.region === r.id);
          const list = all.filter(match);
          const done = all.filter((l) => stamps.includes(l.id)).length;
          const ride = RIDES[modeWith(craft, here, r.id)];
          const expanded = !!query || open === r.id;
          if (query && !list.length) return null;
          return (
            <section key={r.id} data-region={r.id}>
              <button
                onClick={() => setOpen(open === r.id ? null : r.id)}
                className="mb-2 flex w-full items-center justify-between rounded-xl bg-slate-50 px-3 py-2 font-bold text-slate-700 hover:bg-slate-100"
              >
                <span>
                  {expanded ? "▾" : "▸"} {r.emoji} {r.name}{" "}
                  <span className="text-xs font-medium text-slate-500">
                    {all.length}곳 · {ride.emoji} {ride.name}
                  </span>
                </span>
                <span className="text-xs font-medium text-slate-500">
                  도장 {done} / {all.length} {done === all.length && "🏅"}
                </span>
              </button>
              {expanded && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {list.map((l) => (
                    <button
                      key={l.id}
                      onClick={() => go(l)}
                      className="rounded-2xl border border-slate-200 bg-white p-3.5 text-left transition hover:border-accent hover:bg-slate-50"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-2xl">{l.emoji}</span>
                        {stamps.includes(l.id) && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">도장 완료</span>}
                      </div>
                      <div className="mt-1 font-bold text-ink">
                        {l.name}
                      </div>
                      <div className="text-sm text-slate-600">
                        {l.flag} {l.city}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
      <button onClick={() => setPanel("passport")} className="mt-4 min-h-12 w-full rounded-2xl bg-slate-50 p-3 text-center text-sm text-slate-600 hover:bg-slate-100">
        🛂 내 여권 보기 · 도장{" "}
        {stamps.filter((s) => LANDMARKS.some((l) => l.id === s)).length} /{" "}
        {LANDMARKS.length}{" "}
        {LANDMARKS.every((l) => stamps.includes(l.id)) && "🌏 세계 일주 완료!"}
      </button>
    </Modal>
  );
}

/** Landmarks where you can put a lesson to use. */
function FieldMissionList({ onGo }: { onGo: (l: (typeof LANDMARKS)[number]) => void }) {
  const done = useAdventure((s) => s.fieldDone);
  const spots = LANDMARKS.filter((l) => FIELD_MISSIONS[l.id]);
  return (
    <section className="mb-4 rounded-2xl bg-accent/10 p-4">
      <h3 className="font-bold text-ink">🎒 배운 것 써먹기</h3>
      <p className="mb-3 text-sm text-slate-600">
        영어로 주문하고, 파이썬으로 문을 열어요. 성공하면 코인 {FIELD_REWARD}개!
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {spots.map((l) => {
          const m = FIELD_MISSIONS[l.id];
          return (
            <button
              key={l.id}
              onClick={() => onGo(l)}
              className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-left shadow-sm hover:bg-slate-50"
            >
              <span className="text-2xl">{m.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-slate-800">{m.title}</span>
                <span className="block text-xs text-slate-500">
                  {l.name} · {m.kind === "english" ? "영어" : "파이썬"}
                </span>
              </span>
              {done.includes(l.id) && <span aria-label="완료">✅</span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** What you see when you walk up to a landmark. */
export function LandmarkPanel({ id }: { id: string }) {
  const l = LANDMARKS.find((x) => x.id === id);
  const stamped = useStore((s) => s.stamps.includes(id));
  const passed = useAdventure((s) => s.quizDone.includes(id));
  const day = useAdventure((s) => s.stampDays[id]);
  const stampPassport = useAdventure((s) => s.stampPassport);
  const [quizOpen, setQuizOpen] = useState(false);
  const [fresh, setFresh] = useState(false);
  const quiz = useRef<HTMLDivElement>(null);
  const setPanel = useStore((s) => s.setPanel);
  const [mission, setMission] = useState(false);
  if (!l) return null;
  if (mission)
    return (
      <Modal title={`${FIELD_MISSIONS[l.id].emoji} ${FIELD_MISSIONS[l.id].title}`}>
        <FieldMission landmarkId={l.id} onBack={() => setMission(false)} />
      </Modal>
    );
  const stampButton = (
    <Button
     
      onClick={() => {
        stampPassport(l);
        setFresh(true);
      }}
    >
      🛂 여권에 도장 찍기 (+{LANDMARK_REWARD})
    </Button>
  );
  const passport = (
    <button onClick={() => setPanel("passport")} className="inline-flex items-center gap-3 rounded-2xl p-1 text-left font-semibold text-ink hover:bg-black/5">
      <InkStamp l={l} day={day} fresh={fresh} />
      <span className="text-sm underline underline-offset-4">내 여권 보기</span>
    </button>
  );
  return (
    <Modal title={`${l.emoji} ${l.name}`}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-slate-600">
          <span>
            {l.flag} {l.city}
          </span>
          <CountryLinks l={l} />
        </div>
        <ul className="list-inside list-disc space-y-1 text-slate-700">
          {l.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <FieldMissionCard landmarkId={l.id} onStart={() => setMission(true)} />
        <div className="rounded-2xl bg-slate-50 p-4">
          <h3 className="mb-2 font-bold text-ink">
            여기서 쓰는 여행 영어 (🔊 눌러서 듣기)
          </h3>
          <PhraseList items={l.phrases} />
        </div>
        <div ref={quiz}>
          <LandmarkQuiz l={l} open={quizOpen} onOpen={() => setQuizOpen(true)} stamp={stamped ? passport : stampButton} />
        </div>
        <TripStrip
          l={l}
          onGo={(next) => {
            setPanel(null);
            rideToLandmark(next);
          }}
        />
        <WalkStrip
          l={l}
          onPhoto={() => takePhoto(l.id)}
          onGo={(next) => {
            setPanel(null);
            rideToLandmark(next);
          }}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button variant="ghost" onClick={() => setPanel("travel")}>
            ✈️ 다른 명소
          </Button>
          <Button
            variant="ghost"
            onClick={() => takePhoto(l.id)}
          >
            📸 사진 엽서
          </Button>
          {stamped ? (
            !quizOpen && passport
          ) : passed ? (
            !quizOpen && stampButton
          ) : (
            <Button
             
              onClick={() => {
                setQuizOpen(true);
                quiz.current?.scrollIntoView({ block: "start", behavior: "smooth" });
              }}
            >
              🛂 퀴즈 풀고 도장 받기
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
