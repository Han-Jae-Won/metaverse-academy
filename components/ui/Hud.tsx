"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { courseList, useContent } from "@/lib/content-client";
import { progressOf, useStore } from "@/lib/store";
import { BUILDINGS } from "@/components/scene/layout";
import { PlazaPanel } from "./PlazaPanel";
import { ProgressBar } from "./Modal";
import { ChatBox } from "./ChatBox";
import { LANDMARKS } from "@/lib/landmarks";
import { HALLS, hallCourseIds } from "@/lib/halls";
import { courseKind } from "@/lib/courses";
import { Minimap } from "./Minimap";
import { useGraphics } from "@/lib/graphics";
import { EMOTE_ICONS, myEmotes } from "@/lib/shop";
import { Joystick } from "./Joystick";
import { useTrip } from "@/components/scene/Trip";
import { usePhoto } from "@/components/scene/PhotoBooth";
import { TREASURE_COUNT, treasureGotToday, useAdventure } from "@/lib/adventure";
import { DailyButton, DailyPanel, LevelBadge, RetentionLayer } from "./DailyPanel";
import { ANIMALS } from "@/lib/animals";
import { streak } from "@/lib/store";
import { shareInvite } from "@/lib/share";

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


export function Hud() {
  const content = useContent((s) => s.content);
  const name = useStore((s) => s.name);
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

  const nearBuilding = BUILDINGS.find((b) => b.id === nearby);
  const nearLandmark = nearby?.startsWith("landmark:") ? LANDMARKS.find((l) => `landmark:${l.id}` === nearby) : undefined;
  const nearAnimal = nearby?.startsWith("animal:") ? ANIMALS.find((a) => `animal:${a.id}` === nearby) : undefined;
  const nearbyLabel =
    nearby === "plaza"
      ? "📋 안내판"
      : nearBuilding
        ? `${nearBuilding.emoji} ${nearBuilding.label}`
        : nearLandmark
          ? `${nearLandmark.emoji} ${nearLandmark.name}`
          : nearAnimal
            ? `${nearAnimal.emoji} ${nearAnimal.name}`
            : "";
  const hall = HALLS[hallId];
  const [cardOpen, setCardOpen] = useState(true);
  // After the world is up, fetch the panels quietly so opening one is instant.
  useEffect(() => {
    const t = setTimeout(() => {
      void import("./TravelPanels");
      void import("./CoursePanel");
      void import("./GamesPanel");
      void import("./HallPanel");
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
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-800">{name || "학생"}</span>
          <span className="font-extrabold text-amber-600">🪙 {coins}</span>
        </div>
        <div className="mt-2 space-y-2">
          <TreasureLine />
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
          {courseList(content).filter((c) => hallCourseIds(hall).includes(c.id)).map((c) => {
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
        </div>
        )}
      </div>

      <TripBanner />
      <Joystick />
      <PhotoModal />

      {/* top-right: travel + help (icons only on phones) */}
      <div className="fixed right-2 top-2 z-20 flex flex-nowrap gap-1.5 sm:right-3 sm:top-3 sm:gap-2">
        <DailyButton />
        <button
          onClick={() => setPanel("travel")}
          className="whitespace-nowrap rounded-full bg-amber-400/95 px-3 py-2 font-semibold text-amber-950 shadow-lg backdrop-blur hover:bg-amber-300 sm:px-4"
          aria-label="명소 가기"
        >
          ✈️<span className="hidden sm:inline"> 명소 가기</span>
        </button>
        <button
          onClick={() => setPanel("plaza")}
          className="whitespace-nowrap rounded-full bg-white/85 px-3 py-2 font-semibold text-slate-700 shadow-lg backdrop-blur hover:bg-white sm:px-4"
          aria-label="도움말"
        >
          ❓<span className="hidden sm:inline"> 도움말</span>
        </button>
        <QualityButton />
      </div>

      {/* bottom-centre: enter prompt */}
      {nearby && !panel && (
        <div className="fixed bottom-24 left-1/2 z-20 -translate-x-1/2">
          <button
            onClick={() => setPanel(nearby)}
            className="animate-bounce rounded-2xl bg-slate-900/85 px-6 py-3 text-lg font-bold text-white shadow-xl hover:bg-slate-900"
          >
            {nearbyLabel} {nearby === "plaza" ? "읽기" : nearby === "portal" ? "이동하기" : nearLandmark || nearAnimal ? "구경하기" : "들어가기"} <span className="ml-1 rounded bg-white/20 px-2 text-sm">E</span>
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
            className="relative h-12 w-12 whitespace-nowrap rounded-xl bg-amber-400 text-xl font-extrabold leading-none text-amber-950 shadow hover:scale-105"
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
        <div className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-full bg-slate-900/90 px-5 py-2 font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}

      {panel === "course" && hall.courseId && <CoursePanel courseIds={hallCourseIds(hall)} />}
      {panel?.startsWith("animal:") && <AnimalPanel id={panel.slice(7)} />}
      {panel === "zoobook" && <ZooBookPanel />}
      {panel === "breath" && <BreathPanel />}
      {panel === "sound" && <SoundPanel />}
      {panel === "journal" && <JournalPanel />}
      {panel?.startsWith("feed:") && <FeedPanel key={panel} id={panel.slice(5)} fallbackTitle={nearBuilding?.label ?? hall.buildings.find((b) => b.panel === panel)?.label ?? "정보"} />}
      {panel === "portal" && <PortalPanel />}
      {panel === "travel" && <TravelPanel />}
      {panel?.startsWith("landmark:") && <LandmarkPanel id={panel.slice(9)} />}
      {panel === "hall" && <HallPanel />}
      {panel === "games" && <GamesPanel />}
      {panel === "shop" && <ShopPanel />}
      {panel === "plaza" && <PlazaPanel />}
      {panel === "daily" && <DailyPanel />}
      <RetentionLayer />
    </>
  );
}

/** Switch between realistic graphics and a lighter mode for phones. */
function QualityButton() {
  const quality = useGraphics((s) => s.quality);
  const setQuality = useGraphics((s) => s.setQuality);
  const high = quality === "high";
  return (
    <button
      onClick={() => setQuality(high ? "low" : "high")}
      title={high ? "고화질: 그림자·빛 효과 켜짐 (누르면 가볍게)" : "가볍게: 휴대폰용 (누르면 고화질)"}
      className="whitespace-nowrap rounded-full bg-white/85 px-3 py-2 font-semibold text-slate-700 shadow-lg backdrop-blur hover:bg-white"
      aria-label={high ? "고화질" : "가볍게"}
    >
      {high ? "✨" : "🔋"}
      <span className="hidden sm:inline">{high ? " 고화질" : " 가볍게"}</span>
    </button>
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
