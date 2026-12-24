"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { courseList, useContent } from "@/lib/content-client";
import { progressOf, streak, today, useStore } from "@/lib/store";
import { BUILDINGS, CAMPFIRE_POS, OX_O_POS } from "@/components/scene/layout";
import { teleportRequest } from "@/components/scene/Player";
import { PlazaPanel } from "./PlazaPanel";
import { ProgressBar } from "./Modal";
import { ChatBox } from "./ChatBox";
import { LANDMARKS } from "@/lib/landmarks";
import { HALLS, hallCourseIds } from "@/lib/halls";
import { courseKind } from "@/lib/courses";
import { Minimap } from "./Minimap";
import { useGraphics } from "@/lib/graphics";
import { spatial } from "@/lib/wasmSpatial";
import { EMOTE_ICONS, myEmotes } from "@/lib/shop";
import { Joystick } from "./Joystick";
import { useTrip } from "@/components/scene/Trip";
import { usePhoto } from "@/components/scene/PhotoBooth";
import { TREASURE_COUNT, treasureGotToday, useAdventure } from "@/lib/adventure";
import { MonsterLine, MonsterNotice } from "./MonsterStatus";
import { DailyButton, DailyPanel, LevelBadge, RetentionLayer } from "./DailyPanel";
import { ANIMALS } from "@/lib/animals";
import { shareInvite } from "@/lib/share";
import { paletteFor, useTimeOfDay } from "@/lib/timeOfDay";
import { useStudy } from "@/lib/study";
import { AccountButton, AccountPanel } from "./AccountPanel";
import { getOxSnapshot, useOxEvent } from "@/lib/oxEvent";

// Panels load when first opened, so entering a hall downloads less.
const CoursePanel = dynamic(() => import("./CoursePanel").then((m) => m.CoursePanel), { ssr: false });
const GamesPanel = dynamic(() => import("./GamesPanel").then((m) => m.GamesPanel), { ssr: false });
const ShopPanel = dynamic(() => import("./ShopPanel").then((m) => m.ShopPanel), { ssr: false });
const PortalPanel = dynamic(() => import("./PortalPanel").then((m) => m.PortalPanel), { ssr: false });
const LandmarkPanel = dynamic(() => import("./TravelPanels").then((m) => m.LandmarkPanel), { ssr: false });
const TravelPanel = dynamic(() => import("./TravelPanels").then((m) => m.TravelPanel), { ssr: false });
const AnimalPanel = dynamic(() => import("./ZooPanels").then((m) => m.AnimalPanel), { ssr: false });
const ZooBookPanel = dynamic(() => import("./ZooPanels").then((m) => m.ZooBookPanel), { ssr: false });
const BreathPanel = dynamic(() => import("./MeditationPanels").then((m) => m.BreathPanel), { ssr: false });
const JournalPanel = dynamic(() => import("./MeditationPanels").then((m) => m.JournalPanel), { ssr: false });
const SoundPanel = dynamic(() => import("./MeditationPanels").then((m) => m.SoundPanel), { ssr: false });
const FeedPanel = dynamic(() => import("./FeedPanel").then((m) => m.FeedPanel), { ssr: false });
const HallPanel = dynamic(() => import("./HallPanel").then((m) => m.HallPanel), { ssr: false });
const GuestbookPanel = dynamic(() => import("./GuestbookPanel").then((m) => m.GuestbookPanel), { ssr: false });
const StudyPanel = dynamic(() => import("./StudyPanel").then((m) => m.StudyPanel), { ssr: false });
const MonsterPanel = dynamic(() => import("./MonsterPanel").then((m) => m.MonsterPanel), { ssr: false });
const MyRoomPanel = dynamic(() => import("./MyRoomPanel").then((m) => m.MyRoomPanel), { ssr: false });

export function Hud() {
  const content = useContent((s) => s.content);
  const name = useStore((s) => s.name);
  const isGuest = useStore((s) => s.isGuest);
  const rename = useStore((s) => s.rename);
  const coins = useStore((s) => s.coins);
  const completed = useStore((s) => s.completedLessons);
  const certs = useStore((s) => s.certificates);
  const nearby = useStore((s) => s.nearby);
  const panel = useStore((s) => s.panel);
  const toast = useStore((s) => s.toast);
  const setPanel = useStore((s) => s.setPanel);
  const hallId = useStore((s) => s.hallId);
  const playEmote = useStore((s) => s.playEmote);
  const owned = useStore((s) => s.owned);
  const emotes = myEmotes(owned);

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");

  // Pressing E or clicking prompt at campfire sits the avatar right next to the logs & starts 불멍
  useEffect(() => {
    if (panel === "campfire") {
      teleportRequest.current = [CAMPFIRE_POS[0] - 2.35, CAMPFIRE_POS[1]];
      useStudy.getState().startCampfire();
      setPanel(null);
    }
  }, [panel, setPanel]);

  const nearBuilding = BUILDINGS.find((b) => b.id === nearby);
  const nearLandmark = nearby?.startsWith("landmark:") ? LANDMARKS.find((l) => `landmark:${l.id}` === nearby) : undefined;
  const nearAnimal = nearby?.startsWith("animal:") ? ANIMALS.find((a) => `animal:${a.id}` === nearby) : undefined;
  const nearbyLabel =
    nearby === "plaza"
      ? "📋 안내판"
      : nearby === "guestbook"
        ? "✍️ 방명록 칠판"
        : nearby === "study"
          ? "📖 3D 독서실"
          : nearby === "campfire"
            ? "🔥 모닥불 불멍"
            : nearby === "monster"
              ? "👾 복습 몬스터와"
            : nearBuilding
              ? `${nearBuilding.emoji} ${nearBuilding.label}`
              : nearLandmark
                ? `${nearLandmark.emoji} ${nearLandmark.name}`
                : nearAnimal
                  ? `${nearAnimal.emoji} ${nearAnimal.name}`
                  : "";
  const nearbyAction =
    nearby === "plaza"
      ? "읽기"
      : nearby === "guestbook"
        ? "열기"
        : nearby === "study"
          ? "앉아 공부하기"
          : nearby === "campfire"
            ? "앉아 불멍하기"
            : nearby === "monster"
              ? "대결하기"
            : nearby === "portal"
              ? "이동하기"
              : nearLandmark || nearAnimal
                ? "구경하기"
                : "들어가기";

  const hall = HALLS[hallId];
  const [cardOpen, setCardOpen] = useState(true);
  // After the world is up, fetch key panels quietly so opening one is instant.
  useEffect(() => {
    const t = setTimeout(() => {
      void import("./TravelPanels");
      void import("./CoursePanel");
      void import("./GamesPanel");
      void import("./HallPanel");
      void import("./StudyPanel");
    }, 5000);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (window.innerWidth < 640) setCardOpen(false);
  }, []);
  const animals = useStore((s) => s.animals);
  const meditation = useStore((s) => s.meditation);

  return (
    <>
      {/* top-left: profile + progress (folds into a small chip on phones) */}
      <div className="fixed left-2 top-2 z-20 w-auto rounded-2xl bg-white/85 p-2 shadow-lg backdrop-blur sm:left-3 sm:top-3 sm:w-56 sm:p-3">
        <button
          onClick={() => setCardOpen(!cardOpen)}
          className="flex w-full items-center justify-between gap-2 text-xs font-bold text-indigo-600"
          aria-expanded={cardOpen}
        >
          <span className="whitespace-nowrap">
            {HALLS[hallId].emoji} {HALLS[hallId].name}
          </span>
          {!cardOpen && <span className="whitespace-nowrap font-extrabold text-amber-600">🪙 {coins}</span>}
          <span className="text-slate-400">{cardOpen ? "▴" : "▾"}</span>
        </button>
        {cardOpen && (
          <div className="mt-1 w-48 sm:w-auto">
            <LevelBadge />
            {editingName ? (
              <form
                className="mt-1 flex gap-1"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (nameInput.trim()) rename(nameInput);
                  setEditingName(false);
                }}
              >
                <input
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={12}
                  autoFocus
                  placeholder="새 닉네임"
                  className="w-full rounded-lg border border-sky-300 bg-white px-2 py-0.5 text-xs outline-none"
                />
                <button className="rounded-lg bg-sky-500 px-2 py-0.5 text-xs font-bold text-white">확인</button>
              </form>
            ) : (
              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    setNameInput(name);
                    setEditingName(true);
                  }}
                  title="닉네임 변경"
                  className="flex items-center gap-1 truncate font-bold text-slate-800 hover:text-sky-600"
                >
                  <span className="truncate">{name || "학생"}</span>
                  <span className="text-[10px] font-semibold text-slate-400">{isGuest ? "✏️변경" : "✏️"}</span>
                </button>
                <span className="shrink-0 font-extrabold text-amber-600">🪙 {coins}</span>
              </div>
            )}
            <div className="mt-2 space-y-2">
              <TreasureLine />
              <MonsterLine />
              {hall.kind === "zoo" && (
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600">
                    <span>📖 동물 도감</span>
                    <span>
                      {animals.length} / {ANIMALS.length}
                    </span>
                  </div>
                  <ProgressBar value={animals.length / ANIMALS.length} color="bg-emerald-500" />
                </div>
              )}
              {hall.kind === "meditation" && (
                <div className="text-xs font-semibold text-slate-600">
                  🔥 명상 연속 {streak(meditation.days)}일 · 🧘 모두 {meditation.minutes}분
                </div>
              )}
              {hall.kind === "feed" && <div className="text-xs font-semibold text-slate-600">건물에 들어가면 최신 정보를 볼 수 있어요</div>}
              {courseList(content)
                .filter((c) => hallCourseIds(hall).includes(c.id))
                .map((c) => {
                  const p = progressOf(c.id, completed);
                  return (
                    <div key={c.id}>
                      <div className="flex justify-between text-xs font-semibold text-slate-600">
                        <span>
                          {c.emoji} {c.title}
                        </span>
                        <span>{certs[c.id] ? "🎓 수료" : `${Math.round(p * 100)}%`}</span>
                      </div>
                      <ProgressBar value={p} color={certs[c.id] ? "bg-emerald-500" : courseKind(c.id) === "english" ? "bg-sky-500" : "bg-amber-500"} />
                    </div>
                  );
                })}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1 border-t border-slate-100 pt-2 text-[11px] font-bold">
              <button
                onClick={() => setPanel("myroom")}
                className="rounded-lg bg-emerald-50 py-1 text-emerald-800 hover:bg-emerald-100"
              >
                🪴 공부방
              </button>
              <button
                onClick={() => setPanel("guestbook")}
                className="rounded-lg bg-amber-50 py-1 text-amber-800 hover:bg-amber-100"
              >
                ✍️ 방명록
              </button>
              <AccountButton className="col-span-2 rounded-lg bg-sky-50 py-1 text-sky-800 hover:bg-sky-100" />
            </div>
          </div>
        )}
      </div>

      <TripBanner />
      <MonsterNotice />
      <FocusBanner />
      <OxBanner />
      <PerfBadge />
      <Joystick />
      <PhotoModal />

      {/* top-right: daily + OX + travel + time + help + graphics/engine */}
      <div className="fixed right-2 top-2 z-20 flex flex-nowrap gap-1 sm:right-3 sm:top-3 sm:gap-1.5">
        <DailyButton />
        <OxTriggerButton />
        <button
          onClick={() => setPanel("travel")}
          className="whitespace-nowrap rounded-full bg-amber-400/95 px-2.5 py-2 text-sm font-semibold text-amber-950 shadow-lg backdrop-blur hover:bg-amber-300 sm:px-3.5"
          aria-label="명소 가기"
        >
          ✈️<span className="hidden md:inline"> 명소</span>
        </button>
        <TimeButton />
        <button
          onClick={() => setPanel("plaza")}
          className="whitespace-nowrap rounded-full bg-white/85 px-2.5 py-2 text-sm font-semibold text-slate-700 shadow-lg backdrop-blur hover:bg-white sm:px-3"
          aria-label="도움말"
        >
          ❓
        </button>
        <EngineMenuButton />
      </div>

      {/* bottom-centre: enter prompt */}
      {nearby && !panel && (
        <div className="fixed bottom-24 left-1/2 z-20 -translate-x-1/2">
          <button
            onClick={() => setPanel(nearby)}
            className="animate-bounce whitespace-nowrap rounded-2xl bg-slate-900/85 px-6 py-3 text-lg font-bold text-white shadow-xl hover:bg-slate-900"
          >
            {nearbyLabel} {nearbyAction} <span className="ml-1 rounded bg-white/20 px-2 text-sm">E</span>
          </button>
        </div>
      )}

      {/* bottom: emotes */}
      {!panel && (
        <div className="fixed bottom-4 left-1/2 z-20 flex max-w-[92vw] -translate-x-1/2 gap-2 overflow-x-auto rounded-2xl bg-white/80 p-2 shadow-lg backdrop-blur">
          {emotes.map((id, i) => (
            <button
              key={id}
              onClick={() => playEmote(id)}
              className="relative h-12 w-12 shrink-0 rounded-xl bg-white text-2xl shadow hover:scale-110"
              aria-label={id}
            >
              {EMOTE_ICONS[id]}
              <span className="absolute bottom-0.5 right-1 hidden text-[10px] font-bold text-slate-400 sm:inline">{i + 1}</span>
            </button>
          ))}
          <button
            onClick={() => shareInvite(hallId)}
            className="relative h-12 w-12 shrink-0 whitespace-nowrap rounded-xl bg-amber-400 text-xl font-extrabold leading-none text-amber-950 shadow hover:scale-105"
            aria-label="친구 초대"
            title="친구 초대 링크 보내기 (하루 한 번 코인)"
          >
            📣<span className="mt-0.5 block text-[10px]">초대</span>
          </button>
        </div>
      )}

      <ChatBox />
      <Minimap />

      {toast && (
        <div className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-full bg-slate-900/90 px-5 py-2 text-sm font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}

      {panel === "course" && hall.courseId && <CoursePanel courseIds={hallCourseIds(hall)} />}
      {panel?.startsWith("animal:") && <AnimalPanel id={panel.slice(7)} />}
      {panel === "zoobook" && <ZooBookPanel />}
      {panel === "breath" && <BreathPanel />}
      {panel === "sound" && <SoundPanel />}
      {panel === "journal" && <JournalPanel />}
      {panel?.startsWith("feed:") && (
        <FeedPanel
          key={panel}
          id={panel.slice(5)}
          fallbackTitle={nearBuilding?.label ?? hall.buildings.find((b) => b.panel === panel)?.label ?? "정보"}
        />
      )}
      {panel === "portal" && <PortalPanel />}
      {panel === "travel" && <TravelPanel />}
      {panel?.startsWith("landmark:") && <LandmarkPanel id={panel.slice(9)} />}
      {panel === "hall" && <HallPanel />}
      {panel === "games" && <GamesPanel />}
      {panel === "shop" && <ShopPanel />}
      {panel === "plaza" && <PlazaPanel />}
      {panel === "daily" && <DailyPanel />}
      {panel === "guestbook" && <GuestbookPanel />}
      {panel === "study" && <StudyPanel />}
      {panel === "myroom" && <MyRoomPanel />}
      {panel === "account" && <AccountPanel />}
      {panel === "monster" && <MonsterPanel />}
      <RetentionLayer />
    </>
  );
}

/** Cycle between real-time KST and manual Day / Sunset / Night / Morning. */
function TimeButton() {
  const mode = useTimeOfDay((s) => s.mode);
  const cycle = useTimeOfDay((s) => s.cycle);
  const p = paletteFor(mode);
  return (
    <button
      onClick={cycle}
      title={mode === "auto" ? `현재 한국 시간 기준(${p.label}) · 누르면 시간대 변경` : `${p.label} 고정 · 누르면 전환`}
      className="whitespace-nowrap rounded-full bg-white/85 px-2.5 py-2 text-sm font-semibold text-slate-700 shadow-lg backdrop-blur hover:bg-white sm:px-3"
      aria-label="시간대 전환"
    >
      {p.emoji}
      <span className="hidden lg:inline"> {mode === "auto" ? "KST" : p.label}</span>
    </button>
  );
}

/** Graphics quality + WebGL2/WebGPU + WASM performance popover. */
function EngineMenuButton() {
  const quality = useGraphics((s) => s.quality);
  const setQuality = useGraphics((s) => s.setQuality);
  const engine = useGraphics((s) => s.engine);
  const setEngine = useGraphics((s) => s.setEngine);
  const activeBackend = useGraphics((s) => s.activeBackend);
  const webgpuSupported = useGraphics((s) => s.webgpuSupported);
  const gpuName = useGraphics((s) => s.gpuName);
  const showPerf = useGraphics((s) => s.showPerf);
  const togglePerf = useGraphics((s) => s.togglePerf);
  const [open, setOpen] = useState(false);
  const high = quality === "high";

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        title="그래픽·WebGPU·WASM 성능 설정"
        className="whitespace-nowrap rounded-full bg-white/85 px-2.5 py-2 text-sm font-semibold text-slate-700 shadow-lg backdrop-blur hover:bg-white sm:px-3"
        aria-label="그래픽 및 엔진 설정"
      >
        {activeBackend === "webgpu" ? "⚡" : high ? "✨" : "🔋"}
        <span className="hidden xl:inline"> {activeBackend === "webgpu" ? "WebGPU" : high ? "고화질" : "가볍게"}</span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white/95 p-3 text-xs text-slate-700 shadow-2xl backdrop-blur">
          <div className="mb-2 flex items-center justify-between font-bold text-slate-800">
            <span>⚙️ 그래픽 · 엔진 설정</span>
            <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-700">
              ✕
            </button>
          </div>

          <div className="space-y-2">
            <div>
              <div className="mb-1 text-[11px] font-semibold text-slate-500">화질 모드</div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => setQuality("high")}
                  className={`rounded-xl py-1.5 font-bold ${high ? "bg-sky-500 text-white" : "bg-slate-100 text-slate-600"}`}
                >
                  ✨ 고화질
                </button>
                <button
                  onClick={() => setQuality("low")}
                  className={`rounded-xl py-1.5 font-bold ${!high ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-600"}`}
                >
                  🔋 가볍게
                </button>
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                <span>렌더러 엔진</span>
                <span className="text-[10px] text-emerald-600">
                  {webgpuSupported ? "WebGPU 지원됨" : "WebGL2 전용"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => setEngine("webgl2")}
                  className={`rounded-xl py-1.5 font-bold ${engine === "webgl2" ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-600"}`}
                >
                  WebGL2
                </button>
                <button
                  disabled={!webgpuSupported}
                  onClick={() => setEngine("webgpu")}
                  className={`rounded-xl py-1.5 font-bold disabled:opacity-40 ${
                    engine === "webgpu" ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  ⚡ WebGPU
                </button>
              </div>
              {gpuName && <div className="mt-1 truncate text-[10px] text-slate-400">GPU: {gpuName}</div>}
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-2">
              <span>WASM 공간 가속</span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                {spatial.backend === "wasm" ? "WASM ON" : "JS Fallback"}
              </span>
            </div>

            <button
              onClick={togglePerf}
              className={`w-full rounded-xl py-1.5 font-bold ${showPerf ? "bg-amber-400 text-amber-950" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
            >
              📊 실시간 FPS·드로우콜 {showPerf ? "숨기기" : "보기"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Live FPS / Renderer / WASM telemetry pill when toggled on. */
function PerfBadge() {
  const show = useGraphics((s) => s.showPerf);
  const fps = useGraphics((s) => s.fps);
  const drawCalls = useGraphics((s) => s.drawCalls);
  const backend = useGraphics((s) => s.activeBackend);
  if (!show) return null;
  return (
    <div className="pointer-events-none fixed bottom-24 right-3 z-30 rounded-xl bg-slate-900/80 px-3 py-1.5 font-mono text-[11px] font-bold text-emerald-300 shadow-lg backdrop-blur sm:bottom-36">
      {backend.toUpperCase()} · {spatial.backend.toUpperCase()} · {fps} FPS · {drawCalls} draws
    </div>
  );
}

/** OX Quiz trigger button (shows live countdown to :00 hourly event or launches instant practice). */
function OxTriggerButton() {
  const practiceStartedAt = useOxEvent((s) => s.practiceStartedAt);
  const practiceSeed = useOxEvent((s) => s.practiceSeed);
  const startPractice = useOxEvent((s) => s.startPractice);
  const stopPractice = useOxEvent((s) => s.stopPractice);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(t);
  }, []);
  const snap = getOxSnapshot(practiceStartedAt, practiceSeed, now);

  return (
    <button
      onClick={() => {
        if (snap.active && snap.isPractice) {
          stopPractice();
        } else {
          teleportRequest.current = [0, 8.5];
          if (!snap.active) startPractice();
          useStore.getState().showToast("⭕❌ 광장 바닥의 O 또는 X 원 안으로 달려가세요!");
        }
      }}
      title={snap.active ? "OX 퀴즈 진행 중!" : `매시 정각 단체 OX 퀴즈 (${snap.nextHourlyMin}분 뒤) · 누르면 바로 체험`}
      className={`whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-bold shadow-lg backdrop-blur sm:px-3.5 ${
        snap.active ? "animate-pulse bg-rose-500 text-white" : "bg-white/85 text-rose-600 hover:bg-white"
      }`}
    >
      ⭕<span className="hidden md:inline"> {snap.active ? "OX 중!" : "OX 퀴즈"}</span>
    </button>
  );
}

/** Live non-blocking OX Quiz question banner at top-center. */
function OxBanner() {
  const practiceStartedAt = useOxEvent((s) => s.practiceStartedAt);
  const practiceSeed = useOxEvent((s) => s.practiceSeed);
  const myZone = useOxEvent((s) => s.myZone);
  const stopPractice = useOxEvent((s) => s.stopPractice);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  const snap = getOxSnapshot(practiceStartedAt, practiceSeed, now);
  if (!snap.active || !snap.question) return null;

  return (
    <div className="fixed left-1/2 top-16 z-30 w-[92vw] max-w-lg -translate-x-1/2 rounded-3xl border-2 border-white/80 bg-slate-900/90 px-5 py-3 text-center text-white shadow-2xl backdrop-blur sm:top-16">
      <div className="flex items-center justify-between text-xs font-bold text-amber-300">
        <span>
          {snap.isPractice ? "🎯 연습 OX 퀴즈" : "📢 매시 정각 단체 OX"} · {snap.round}/{snap.totalRounds} ({snap.question.category})
        </span>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-white">⏱️ {snap.secondsLeft}초</span>
          {snap.isPractice && (
            <button onClick={stopPractice} className="text-slate-300 hover:text-white">
              ✕
            </button>
          )}
        </div>
      </div>
      <div className="mt-1.5 text-base font-extrabold leading-snug sm:text-lg">{snap.question.q}</div>
      {snap.phase === "pick" ? (
        <div className="mt-2 flex items-center justify-center gap-3 text-xs">
          <span className={myZone ? "font-bold text-emerald-300" : "text-slate-300"}>
            {myZone ? `내 위치: ${myZone === "O" ? "⭕ O 존" : "❌ X 존"}` : "광장 바닥의 ⭕ O / ❌ X 원 안으로 이동하세요!"}
          </span>
          {!myZone && (
            <button
              onClick={() => (teleportRequest.current = [OX_O_POS[0] + 5.2, OX_O_POS[1] + 4.3])}
              className="rounded-full bg-white/20 px-2.5 py-0.5 font-bold hover:bg-white/30"
            >
              광장으로 이동
            </button>
          )}
        </div>
      ) : (
        <div className="mt-2 rounded-xl bg-white/15 px-3 py-1.5 text-xs">
          <b className="text-emerald-300">정답: {snap.question.answer === "O" ? "⭕ O" : "❌ X"}</b> · {snap.question.explain}
        </div>
      )}
    </div>
  );
}

/** Non-blocking Pomodoro Study / Campfire focus bar. */
function FocusBanner() {
  const mode = useStudy((s) => s.mode);
  const subject = useStudy((s) => s.subject);
  const endAt = useStudy((s) => s.endAt);
  const startedAt = useStudy((s) => s.startedAt);
  const stop = useStudy((s) => s.stop);
  const finishStudy = useStudy((s) => s.finishStudy);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (mode === "idle") return;
    const t = setInterval(() => {
      const cur = Date.now();
      setNow(cur);
      const st = useStudy.getState();
      if (st.mode === "study" && st.endAt && cur >= st.endAt) {
        finishStudy();
      }
      if (st.mode === "campfire" && st.startedAt && cur - st.startedAt >= 60_000) {
        const d = today();
        if (st.campfireRewardedDay !== d) {
          useStudy.setState({ campfireRewardedDay: d });
          useStore.getState().addCoins(10, "1분 불멍 힐링 완료! 🔥");
        }
      }
    }, 500);
    return () => clearInterval(t);
  }, [mode, finishStudy]);

  if (mode === "idle") return null;

  if (mode === "campfire") {
    const elapsed = startedAt ? Math.floor((now - startedAt) / 1000) : 0;
    const mm = Math.floor(elapsed / 60);
    const ss = String(elapsed % 60).padStart(2, "0");
    return (
      <div className="fixed left-1/2 top-16 z-20 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full bg-orange-950/85 px-4 py-2 text-xs font-bold text-orange-100 shadow-xl backdrop-blur sm:text-sm">
        <span>🔥 불멍 중 · {mm}:{ss}</span>
        <button onClick={stop} className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs hover:bg-white/30">
          일어나기
        </button>
      </div>
    );
  }

  const left = endAt ? Math.max(0, Math.ceil((endAt - now) / 1000)) : 0;
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div className="fixed left-1/2 top-16 z-20 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full bg-amber-950/85 px-4 py-2 text-xs font-bold text-amber-100 shadow-xl backdrop-blur sm:text-sm">
      <span>
        📖 {subject} 집중 중 · {mm}:{ss}
      </span>
      <button onClick={stop} className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs hover:bg-white/30">
        그만하기
      </button>
    </div>
  );
}

const TRIP_LABEL = { plane: "✈️ 비행기", train: "🚆 기차", car: "🚗 자동차" } as const;

/** "Flying to …" banner while riding to a landmark. */
function TripBanner() {
  const active = useTrip((s) => s.active);
  if (!active) return null;
  return (
    <div className="pointer-events-none fixed left-1/2 top-16 z-30 -translate-x-1/2 animate-pulse whitespace-nowrap rounded-full bg-slate-900/80 px-4 py-2 text-sm font-semibold text-white shadow-xl sm:top-20">
      {TRIP_LABEL[active.mode]}로 {active.name}에 가는 중…
    </div>
  );
}

/** Today's treasure hunt progress. */
function TreasureLine() {
  const got = useAdventure((s) => treasureGotToday(s).length);
  return (
    <div>
      <div className="flex justify-between text-xs font-semibold text-slate-600">
        <span title="지도의 노란 점을 찾아가 보세요">💰 오늘의 보물</span>
        <span>
          {got} / {TREASURE_COUNT}
        </span>
      </div>
      <ProgressBar value={got / TREASURE_COUNT} color="bg-yellow-400" />
    </div>
  );
}

/** Shows a souvenir photo with save and share buttons. */
function PhotoModal() {
  const { url, title } = usePhoto();
  if (!url) return null;
  const close = () => usePhoto.setState({ url: null });
  const share = async () => {
    try {
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], "metaverse-academy.jpg", { type: "image/jpeg" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title });
        return;
      }
    } catch {}
    const a = document.createElement("a");
    a.href = url;
    a.download = "metaverse-academy.jpg";
    a.click();
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" onClick={close}>
      <div className="w-full max-w-xl rounded-3xl bg-white p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 font-bold text-slate-800">📸 기념사진</div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt={title} className="w-full rounded-xl shadow" />
        <div className="mt-3 flex justify-end gap-2">
          <button onClick={close} className="rounded-full bg-slate-100 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-200">
            닫기
          </button>
          <a href={url} download="metaverse-academy.jpg" className="rounded-full bg-sky-500 px-4 py-2 font-semibold text-white hover:bg-sky-400">
            💾 저장
          </a>
          <button onClick={share} className="rounded-full bg-amber-400 px-4 py-2 font-semibold text-amber-950 hover:bg-amber-300">
            📤 공유
          </button>
        </div>
      </div>
    </div>
  );
}
