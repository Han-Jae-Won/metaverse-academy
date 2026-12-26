"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ChevronDown, CircleHelp, House, Moon, Pencil, Plane, SlidersHorizontal, Smile, Sparkles, Sun, Sunrise, Sunset, UserPlus, X, type LucideIcon } from "lucide-react";
import { courseList, useContent } from "@/lib/content-client";
import { progressOf, streak, today, useStore } from "@/lib/store";
import { BUILDINGS, CAMPFIRE_POS, OX_O_POS } from "@/components/scene/layout";
import { teleportRequest } from "@/components/scene/Player";
import { PlazaPanel } from "./PlazaPanel";
import { ProgressBar } from "./Modal";
import { ChatBox } from "./ChatBox";
import { LANDMARKS } from "@/lib/landmarks";
import { HALLS, hallCourseIds } from "@/lib/halls";
import { Minimap } from "./Minimap";
import { useGraphics } from "@/lib/graphics";
import { spatial } from "@/lib/wasmSpatial";
import { EMOTE_ICONS, myEmotes } from "@/lib/shop";
import { Joystick } from "./Joystick";
import { useBackButton } from "./useBackButton";
import { rideHome, skipTrip, useTrip } from "@/components/scene/Trip";
import { useZone } from "@/lib/zone";
import { zoneOf } from "@/lib/world/map";
import { POSE_SECONDS, usePhoto } from "@/components/scene/PhotoBooth";
import { TREASURE_COUNT, treasureGotToday, treasureRegion, useAdventure } from "@/lib/adventure";
import { MonsterLine, MonsterNotice } from "./MonsterStatus";
import { ArrivalGuide } from "./ArrivalGuide";
import { FishLine } from "./FishLine";
import { isGolf } from "@/lib/leisure";
import { useSea } from "@/lib/seaPlay";
import { boardBoat, goAshore } from "@/components/scene/Boat";
import { SeaBar } from "./SeaBar";
import { StoryLine, StoryNotice, StoryReturn } from "./StoryLine";
import { villagerOf, type VillagerId } from "@/lib/storyChapters";
import { DailyButton, DailyPanel, LevelBadge, RetentionLayer } from "./DailyPanel";
import { ANIMALS } from "@/lib/animals";
import { shareInvite } from "@/lib/share";
import { launchFireworks } from "@/lib/fireworks";
import { sendFireworks } from "@/lib/multiplayer";
import { kstPhase, paletteFor, useTimeOfDay, type TimeMode, type TimePhase } from "@/lib/timeOfDay";
import { useStudy } from "@/lib/study";
import { AccountButton, AccountPanel } from "./AccountPanel";
import { RankingButton, RankingPanel } from "./RankingPanel";
import { getOxSnapshot, useOxEvent } from "@/lib/oxEvent";
import { RIDES } from "@/lib/world/map";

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
const FishingPanel = dynamic(() => import("./FishingPanel").then((m) => m.FishingPanel), { ssr: false });
const GolfPanel = dynamic(() => import("./GolfPanel").then((m) => m.GolfPanel), { ssr: false });
const SurfPanel = dynamic(() => import("./SurfPanel").then((m) => m.SurfPanel), { ssr: false });
const BandPanel = dynamic(() => import("./BandPanel").then((m) => m.BandPanel), { ssr: false });
const FishBookPanel = dynamic(() => import("./FishBookPanel").then((m) => m.FishBookPanel), { ssr: false });
const RetroPanel = dynamic(() => import("./RetroPanel").then((m) => m.RetroPanel), { ssr: false });
const BooksPanel = dynamic(() => import("./BooksPanel").then((m) => m.BooksPanel), { ssr: false });
const VillagerPanel = dynamic(() => import("./StoryPanel").then((m) => m.VillagerPanel), { ssr: false });
const StoryBookPanel = dynamic(() => import("./StoryPanel").then((m) => m.StoryBookPanel), { ssr: false });
const PassportPanel = dynamic(() => import("./PassportPanel").then((m) => m.PassportPanel), { ssr: false });
const PostcardPanel = dynamic(() => import("./PostcardPanel").then((m) => m.PostcardPanel), { ssr: false });
const PizzaPanel = dynamic(() => import("./PizzaPanel").then((m) => m.PizzaPanel), { ssr: false });
const LabPanel = dynamic(() => import("./LabPanel").then((m) => m.LabPanel), { ssr: false });
const RoadmapPanel = dynamic(() => import("./RoadmapPanel").then((m) => m.RoadmapPanel), { ssr: false });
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
  const aiming = usePhoto((s) => !!s.aim);
  useBackButton();

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");

  // Pressing E or clicking prompt at campfire sits the avatar right next to the logs & starts 불멍
  useEffect(() => {
    if (panel === "campfire") {
      teleportRequest.current = [CAMPFIRE_POS[0] - 2.35, CAMPFIRE_POS[1]];
      useStudy.getState().startCampfire();
      setPanel(null);
    }
    // these two act at once instead of opening a window
    if (panel === "boat" || panel === "ashore") {
      setPanel(null);
      if (panel === "boat") boardBoat();
      else goAshore();
    }
  }, [panel, setPanel]);
  const shore = useZone((s) => s.here);

  const nearBuilding = BUILDINGS.find((b) => b.id === nearby);
  const nearLandmark = nearby?.startsWith("landmark:") ? LANDMARKS.find((l) => `landmark:${l.id}` === nearby) : undefined;
  const nearAnimal = nearby?.startsWith("animal:") ? ANIMALS.find((a) => `animal:${a.id}` === nearby) : undefined;
  const nearVillager = nearby?.startsWith("villager:") ? villagerOf(nearby.slice(9) as VillagerId) : undefined;
  const nearbyLabel =
    nearby === "plaza"
      ? "📋 안내판"
      : nearby === "guestbook"
        ? "✍️ 방명록 칠판"
        : nearby === "study"
          ? "📖 3D 독서실"
          : nearby === "campfire"
            ? "🔥 모닥불 불멍"
            : nearby === "station"
              ? "🚆 기차역에서"
            : nearby === "airport"
              ? "✈️ 공항에서"
            : nearby === "monster"
              ? "👾 복습 몬스터와"
            : nearby === "fishing"
              ? "🎣 낚시터"
            : nearby === "retro"
              ? "🪀 추억의 놀이마당"
            : nearby === "books"
              ? "📖 그림책 나무"
            : nearby === "myroom"
              ? "🏠 내 방"
            : nearby === "pizza"
              ? "🍕 피자 가게"
            : nearby === "lab"
              ? "🧪 과학 실험실"
            : nearby === "boat"
              ? "⛵ 배"
            : nearby === "surf"
              ? "🏄 서핑"
            : nearby === "band"
              ? "🎵 합주 무대에서"
            : nearby === "ashore"
              ? `🏝️ ${zoneOf(shore).name}에`
            : isGolf(nearby)
              ? nearby === "golf" ? "⛳ 파크 골프" : `⛳ ${nearby!.slice(5)}번 홀에서`
            : nearBuilding
              ? `${nearBuilding.emoji} ${nearBuilding.label}`
              : nearLandmark
                ? `${nearLandmark.emoji} ${nearLandmark.name}`
                : nearAnimal
                  ? `${nearAnimal.emoji} ${nearAnimal.name}`
                  : nearVillager
                    ? `${nearVillager.emoji} ${nearVillager.name}`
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
            : nearby === "station" || nearby === "airport"
              ? "떠나기"
            : nearby === "monster"
              ? "대결하기"
            : nearby === "fishing"
              ? "낚시하기"
            : nearby === "retro"
              ? "놀기"
            : nearby === "books"
              ? "책 읽기"
            : nearby === "boat"
              ? "타기"
            : nearby === "surf"
              ? "하기"
            : nearby === "band"
              ? "연주하기"
            : nearby === "ashore"
              ? "내리기"
            : isGolf(nearby)
              ? "치기"
            : nearby === "portal"
              ? "이동하기"
              : nearLandmark || nearAnimal
                ? "구경하기"
                : nearVillager
                  ? "만나기"
                  : "들어가기";

  const hall = HALLS[hallId];
  const [cardOpen, setCardOpen] = useState(true);
  const [emotesOpen, setEmotesOpen] = useState(false);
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
    if (isPhone()) setCardOpen(false);
  }, []);
  const animals = useStore((s) => s.animals);
  const meditation = useStore((s) => s.meditation);

  return (
    <>
      {/* top-left: profile + progress (folds into a small chip on phones) */}
      <div
        className={`glass fixed left-2 top-2 max-h-[calc(100dvh-1rem)] w-auto overflow-y-auto rounded-2xl px-3 py-1 sm:left-4 sm:top-4 sm:w-60 sm:px-4 sm:py-2 short:left-2 short:top-2 short:w-auto short:px-3 short:py-1 ${cardOpen ? "z-[31] pointer-coarse:!bg-white/95" : "z-20"}`}
      >
        <button
          onClick={() => setCardOpen(!cardOpen)}
          className="flex h-10 w-full items-center justify-between gap-2 text-sm font-bold"
          aria-expanded={cardOpen}
        >
          <span className="whitespace-nowrap">
            <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-accent align-middle" />
            {HALLS[hallId].name}
          </span>
          {!cardOpen && <CoinCount n={coins} />}
          <ChevronDown size={16} className={`text-slate-400 max-[389px]:hidden transition ${cardOpen ? "rotate-180" : ""}`} />
        </button>
        {cardOpen && (
          <div className="w-52 pb-3 sm:w-auto sm:pb-2 short:w-56">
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
                  className="w-full rounded-lg border border-accent bg-white px-2 py-0.5 text-base outline-none pointer-fine:text-xs"
                />
                <button className="shrink-0 rounded-lg bg-accent px-3 py-0.5 text-xs font-bold text-white pointer-coarse:min-h-10">확인</button>
              </form>
            ) : (
              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    setNameInput(name);
                    setEditingName(true);
                  }}
                  title="닉네임 변경"
                  className="flex items-center gap-1 truncate font-bold hover:text-accent pointer-coarse:min-h-10"
                >
                  <span className="truncate">{name || "학생"}</span>
                  <Pencil size={12} className="shrink-0 text-slate-400" aria-label={isGuest ? "닉네임 정하기" : "닉네임 변경"} />
                </button>
                <CoinCount n={coins} />
              </div>
            )}
            <div className="mt-3 space-y-2.5 pointer-coarse:[&_button]:min-h-10 pointer-coarse:[&_button]:items-center">
              <StoryLine />
              <TreasureLine />
              <MonsterLine />
              <FishLine />
              {hall.kind === "zoo" && (
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600">
                    <span>동물 도감</span>
                    <span>
                      {animals.length} / {ANIMALS.length}
                    </span>
                  </div>
                  <ProgressBar value={animals.length / ANIMALS.length} color="bg-emerald-500" />
                </div>
              )}
              {hall.kind === "meditation" && (
                <div className="text-xs font-semibold text-slate-600">
                  명상 연속 {streak(meditation.days)}일 · 모두 {meditation.minutes}분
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
                          {c.title}
                        </span>
                        <span>{certs[c.id] ? "🎓 수료" : `${Math.round(p * 100)}%`}</span>
                      </div>
                      <ProgressBar value={p} color={certs[c.id] ? "bg-emerald-600" : "bg-accent"} />
                    </div>
                  );
                })}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-1.5 text-[13px] font-semibold">
              <button
                onClick={() => setPanel("roadmap")}
                className="col-span-2 min-h-9 rounded-lg bg-ink/5 py-1 pointer-coarse:min-h-11 hover:bg-ink/10"
              >
                진도 지도
              </button>
              <button
                onClick={() => setPanel("passport")}
                className="col-span-2 min-h-9 rounded-lg bg-ink/5 py-1 pointer-coarse:min-h-11 hover:bg-ink/10"
              >
                내 여권과 엽서첩
              </button>
              <button
                onClick={() => setPanel("myroom")}
                className="min-h-9 rounded-lg bg-ink/5 py-1 pointer-coarse:min-h-11 hover:bg-ink/10"
              >
                내 방
              </button>
              <button
                onClick={() => setPanel("guestbook")}
                className="min-h-9 rounded-lg bg-ink/5 py-1 pointer-coarse:min-h-11 hover:bg-ink/10"
              >
                방명록
              </button>
              <RankingButton className="min-h-9 rounded-lg bg-ink/5 py-1 pointer-coarse:min-h-11 hover:bg-ink/10" />
              <AccountButton short className="min-h-9 rounded-lg bg-ink/5 py-1 pointer-coarse:min-h-11 hover:bg-ink/10" />
            </div>
          </div>
        )}
      </div>

      <TripBanner />
      <SeaBar />
      <MonsterNotice />
      <StoryNotice />
      <StoryReturn />
      <ArrivalGuide />
      <FocusBanner />
      <OxBanner />
      <PerfBadge />
      <Joystick />
      <PhotoCountdown />

      {/* top-right: daily + OX + travel + time + help + graphics/engine */}
      <div className="glass fixed right-2 top-2 z-30 flex flex-nowrap items-center rounded-2xl p-1 sm:right-4 sm:top-4 short:right-2 short:top-2">
        <DailyButton />
        <OxTriggerButton />
        <HomeButton className="max-sm:hidden" />
        <button onClick={() => setPanel("travel")} className="hud-btn" aria-label="명소 가기">
          <Plane />
          <span className="hidden lg:inline">세계 명소</span>
        </button>
        <span className="mx-1 hidden h-5 w-px bg-ink/15 sm:block" />
        <button onClick={() => setPanel("plaza")} className="hud-btn max-sm:hidden" aria-label="도움말" title="도움말">
          <CircleHelp />
        </button>
        <SettingsButton onHelp={() => setPanel("plaza")} />
      </div>

      {/* bottom-centre: enter prompt (on phones it sits between the chat and the stick) */}
      {nearby && !panel && !aiming && (
        <div className="fixed bottom-36 left-1/2 z-20 -translate-x-1/2 sm:bottom-24">
          <button
            onClick={() => setPanel(nearby)}
            data-enter={nearby}
            className="glass-dark rise flex min-h-14 max-w-[calc(100vw-1.5rem)] touch-manipulation items-center gap-3 whitespace-nowrap rounded-full py-2 pl-6 pr-2 text-base font-semibold hover:brightness-125 active:scale-95 sm:min-h-12 sm:pr-2.5"
          >
            <span className="truncate">
              {nearbyLabel} {nearbyAction}
            </span>
            <span className="flex h-10 min-w-8 shrink-0 items-center justify-center rounded-full bg-accent px-4 text-base font-bold sm:h-8 sm:px-2 sm:text-sm">
              <span className="hidden sm:pointer-fine:inline">E</span>
              <span className="sm:pointer-fine:hidden">열기</span>
            </span>
          </button>
        </div>
      )}

      {/* bottom: emotes */}
      {!panel && (
        <div className="fixed bottom-6 right-3 z-20 flex max-w-[calc(100vw-1.5rem)] flex-col items-end gap-2 sm:bottom-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 short:bottom-4 short:left-auto short:right-3 short:translate-x-0">
          <div
            className={`glass gap-1 rounded-2xl p-1.5 sm:flex sm:max-w-[60vw] sm:overflow-x-auto ${emotesOpen ? "rise grid grid-cols-4 short:flex" : "hidden short:hidden"}`}
          >
            {emotes.map((id, i) => (
              <button
                key={id}
                onClick={() => {
                  playEmote(id);
                  setEmotesOpen(false);
                }}
                className="relative h-11 w-11 shrink-0 rounded-xl text-[22px] transition hover:bg-ink/8"
                aria-label={id}
              >
                {EMOTE_ICONS[id]}
                <span className="absolute bottom-0 right-1 hidden text-[10px] font-semibold text-slate-400 sm:inline">{i + 1}</span>
              </button>
            ))}
            <button
              onClick={() => {
                const seed = launchFireworks();
                if (seed === null) useStore.getState().showToast("🎆 지금 불꽃놀이 중이에요. 하늘을 보세요!");
                else sendFireworks(seed);
                setEmotesOpen(false);
              }}
              className="hud-btn max-sm:col-span-4 sm:h-11"
              title="불꽃놀이 쏘아 올리기 (같은 캠퍼스 친구에게도 보여요)"
            >
              <Sparkles /> 불꽃놀이
            </button>
            <button onClick={() => shareInvite(hallId)} className="hud-btn max-sm:col-span-4 sm:h-11" title="친구 초대 링크 보내기 (하루 한 번 코인)">
              <UserPlus /> 초대
            </button>
          </div>
          <button
            onClick={() => setEmotesOpen((o) => !o)}
            className="glass flex h-14 w-14 items-center justify-center rounded-full sm:hidden short:flex"
            aria-label={emotesOpen ? "동작 닫기" : "동작, 불꽃놀이, 친구 초대"}
            aria-expanded={emotesOpen}
          >
            {emotesOpen ? <X size={24} /> : <Smile size={26} />}
          </button>
        </div>
      )}

      <ChatBox />
      <Minimap>
        <HomeButton className="glass !h-12 !rounded-2xl sm:hidden" />
      </Minimap>

      {toast && (
        <div className="glass-dark rise pointer-events-none fixed inset-x-4 top-[4.5rem] short:top-2 z-50 mx-auto w-fit max-w-md rounded-2xl px-5 py-2.5 text-center text-sm font-semibold">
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
      {(panel === "travel" || panel === "station" || panel === "airport") && <TravelPanel key={panel} via={panel} />}
      {panel?.startsWith("landmark:") && <LandmarkPanel id={panel.slice(9)} />}
      {panel === "hall" && <HallPanel />}
      {panel === "games" && <GamesPanel />}
      {panel === "shop" && <ShopPanel />}
      {panel === "plaza" && <PlazaPanel />}
      {panel === "daily" && <DailyPanel />}
      {panel === "guestbook" && <GuestbookPanel />}
      {panel === "study" && <StudyPanel />}
      {panel === "roadmap" && <RoadmapPanel />}
      {panel === "myroom" && <MyRoomPanel />}
      {(panel === "passport" || panel === "album") && <PassportPanel tab={panel} />}
      {panel === "postcard" && <PostcardPanel />}
      {panel === "account" && <AccountPanel />}
      {panel === "monster" && <MonsterPanel />}
      {panel === "fishing" && <FishingPanel />}
      {panel === "retro" && <RetroPanel />}
      {panel === "books" && <BooksPanel />}
      {panel?.startsWith("villager:") && <VillagerPanel key={panel} id={panel.slice(9) as VillagerId} />}
      {panel === "story" && <StoryBookPanel />}
      {panel === "pizza" && <PizzaPanel />}
      {panel?.startsWith("lab") && <LabPanel />}
      {isGolf(panel) && <GolfPanel />}
      {panel === "surf" && <SurfPanel />}
      {panel === "band" && <BandPanel />}
      {panel === "fishbook" && <FishBookPanel />}
      {panel === "ranking" && <RankingPanel />}
      <RetentionLayer />
    </>
  );
}

/** A phone, upright or sideways. Panels that would cover the view start folded there. */
export const isPhone = () => window.matchMedia("(width < 40rem), ((height < 30rem) and (pointer: coarse))").matches;

function CoinCount({ n }: { n: number }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-bold tabular-nums" aria-label={`코인 ${n}개`}>
      <span className="h-3.5 w-3.5 rounded-full border-2 border-amber-300 bg-amber-500" /> {n}
    </span>
  );
}

const PHASE_ICON: Record<TimePhase, LucideIcon> = { morning: Sunrise, day: Sun, sunset: Sunset, night: Moon };
const TIME_CHOICES: TimeMode[] = ["auto", "morning", "day", "sunset", "night"];

const segment = (on: boolean) =>
  `flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 font-semibold transition disabled:opacity-40 ${on ? "bg-white text-ink shadow-sm" : "text-slate-500 hover:text-ink"}`;

/** View settings: time of day, graphics quality, and the renderer details tucked under "고급". */
function SettingsButton({ onHelp }: { onHelp: () => void }) {
  const mode = useTimeOfDay((s) => s.mode);
  const setMode = useTimeOfDay((s) => s.setMode);
  const quality = useGraphics((s) => s.quality);
  const setQuality = useGraphics((s) => s.setQuality);
  const engine = useGraphics((s) => s.engine);
  const setEngine = useGraphics((s) => s.setEngine);
  const webgpuSupported = useGraphics((s) => s.webgpuSupported);
  const gpuName = useGraphics((s) => s.gpuName);
  const showPerf = useGraphics((s) => s.showPerf);
  const togglePerf = useGraphics((s) => s.togglePerf);
  const [open, setOpen] = useState(false);
  const high = quality === "high";

  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="hud-btn" aria-label="화면 설정" title="화면 설정" aria-expanded={open}>
        <SlidersHorizontal />
      </button>
      {open && (
        <div className="glass rise absolute right-0 top-14 w-[min(19rem,calc(100vw-1rem))] max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-2xl !bg-white/95 p-4 text-sm">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-base font-bold">화면 설정</span>
            <button onClick={() => setOpen(false)} className="-mr-2 flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100" aria-label="설정 닫기">
              <X size={18} />
            </button>
          </div>

          <div className="mb-1.5 text-[13px] font-semibold text-slate-600">시간대</div>
          <div className="grid grid-cols-5 gap-0.5 rounded-xl bg-slate-100 p-1 text-xs">
            {TIME_CHOICES.map((m) => {
              const Icon = PHASE_ICON[m === "auto" ? kstPhase() : m];
              return (
                <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} data-time={m} className={`${segment(mode === m)} min-h-14 flex-col !gap-1 !px-0`}>
                  <Icon size={18} />
                  {m === "auto" ? "지금" : paletteFor(m).label}
                </button>
              );
            })}
          </div>

          <div className="mb-1.5 mt-4 text-[13px] font-semibold text-slate-600">화질</div>
          <div className="grid grid-cols-2 gap-0.5 rounded-xl bg-slate-100 p-1">
            <button onClick={() => setQuality("high")} aria-pressed={high} className={segment(high)}>
              고화질
            </button>
            <button onClick={() => setQuality("low")} aria-pressed={!high} className={segment(!high)}>
              가볍게
            </button>
          </div>

          <button
            onClick={() => {
              setOpen(false);
              onHelp();
            }}
            className="mt-3 flex min-h-11 w-full items-center gap-2 rounded-xl px-2 font-semibold hover:bg-slate-100 sm:hidden"
          >
            <CircleHelp size={18} /> 도움말
          </button>

          <details className="mt-3 border-t border-slate-200 pt-3 text-xs text-slate-600">
            <summary className="cursor-pointer font-semibold">고급</summary>
            <div className="mt-2 grid grid-cols-2 gap-0.5 rounded-xl bg-slate-100 p-1">
              <button onClick={() => setEngine("webgl2")} className={segment(engine === "webgl2")}>
                WebGL2
              </button>
              <button disabled={!webgpuSupported} onClick={() => setEngine("webgpu")} className={segment(engine === "webgpu")}>
                WebGPU
              </button>
            </div>
            {gpuName && <div className="mt-1.5 truncate">GPU: {gpuName}</div>}
            <div className="mt-1.5">공간 계산: {spatial.backend === "wasm" ? "WASM" : "JavaScript"}</div>
            <button onClick={togglePerf} className="mt-2 min-h-10 w-full rounded-xl bg-slate-100 font-semibold hover:bg-slate-200">
              초당 화면 수 {showPerf ? "숨기기" : "보기"}
            </button>
          </details>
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
      className={`hud-btn ${snap.active ? "!bg-rose-600 !text-white" : ""}`}
      aria-label={snap.active ? "OX 퀴즈 진행 중" : "OX 퀴즈"}
    >
      <span className="text-[15px] font-extrabold tracking-tight">OX</span>
      <span className="hidden lg:inline">{snap.active ? "진행 중" : "퀴즈"}</span>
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
    <div className="fixed left-1/2 top-16 z-30 w-[92vw] max-w-lg -translate-x-1/2 glass-dark rounded-2xl px-5 py-4 text-center sm:top-20 short:top-16 short:max-w-md short:py-2">
      <div className="flex items-center justify-between text-xs font-bold text-amber-300">
        <span>
          {snap.isPractice ? "🎯 연습 OX 퀴즈" : "📢 매시 정각 단체 OX"} · {snap.round}/{snap.totalRounds} ({snap.question.category})
        </span>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-white">⏱️ {snap.secondsLeft}초</span>
          {snap.isPractice && (
            <button onClick={stopPractice} className="-my-2 -mr-3 flex h-11 w-11 items-center justify-center text-base text-slate-300 hover:text-white" aria-label="연습 퀴즈 그만하기">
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
              className="shrink-0 whitespace-nowrap rounded-full bg-white/20 px-3.5 py-0.5 font-bold hover:bg-white/30 pointer-coarse:min-h-11"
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
      <div className="fixed left-1/2 top-16 z-20 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap glass-dark rounded-full py-2 pl-5 pr-2 text-xs font-semibold sm:top-20 sm:text-sm">
        <span>🔥 불멍 중 · {mm}:{ss}</span>
        <button onClick={stop} className="rounded-full bg-white/20 px-3.5 py-0.5 text-xs hover:bg-white/30 pointer-coarse:min-h-10">
          일어나기
        </button>
      </div>
    );
  }

  const left = endAt ? Math.max(0, Math.ceil((endAt - now) / 1000)) : 0;
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div className="fixed left-1/2 top-16 z-20 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap glass-dark rounded-full py-2 pl-5 pr-2 text-xs font-semibold sm:top-20 sm:text-sm">
      <span>
        📖 {subject} 집중 중 · {mm}:{ss}
      </span>
      <button onClick={stop} className="rounded-full bg-white/20 px-3.5 py-0.5 text-xs hover:bg-white/30 pointer-coarse:min-h-10">
        그만하기
      </button>
    </div>
  );
}

/** Back to the village, shown while you are on another island. */
function HomeButton({ className = "" }: { className?: string }) {
  const away = useZone((s) => s.here !== "village");
  const riding = useTrip((s) => !!s.active);
  const sailing = useSea((s) => s.sailing);
  if (!away || riding || sailing) return null;
  return (
    <button onClick={rideHome} className={`hud-btn !bg-accent !text-white ${className}`} aria-label="마을로 돌아가기">
      <House />
      <span>마을로</span>
    </button>
  );
}

/** Banner while riding, with a way to skip the trip, and the fade when boarding and arriving. */
function TripBanner() {
  const active = useTrip((s) => s.active);
  const cut = useTrip((s) => s.cut);
  return (
    <>
      {cut > 0 && <div key={cut} className="trip-cut" aria-hidden />}
      {active && (
        <div className="fixed left-1/2 top-[7.75rem] z-30 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full py-1.5 pl-5 pr-1.5 text-sm font-semibold glass-dark sm:top-20">
          {active.ride ?? `${RIDES[active.mode].emoji} ${RIDES[active.mode].name}`} · {active.name} 가는 중
          <button onClick={skipTrip} className="min-h-9 rounded-full bg-white/20 px-3.5 text-[13px] hover:bg-white/30">
            바로 도착
          </button>
        </div>
      )}
    </>
  );
}

/** Today's treasure hunt progress. */
function TreasureLine() {
  const got = useAdventure((s) => treasureGotToday(s).length);
  return (
    <div>
      <div className="flex justify-between text-xs font-semibold text-slate-600">
        <span title={`절반은 마을 산책로, 절반은 ${treasureRegion().name}에 있어요. 지도의 노란 점을 찾아가 보세요`}>오늘의 보물 (마을·{treasureRegion().name})</span>
        <span>
          {got} / {TREASURE_COUNT}
        </span>
      </div>
      <ProgressBar value={got / TREASURE_COUNT} color="bg-amber-500" />
    </div>
  );
}

/** Counts down to a landmark picture, so you can pose. */
function PhotoCountdown() {
  const aim = usePhoto((s) => s.aim);
  const [left, setLeft] = useState(POSE_SECONDS);
  useEffect(() => {
    if (!aim) return;
    const tick = () => setLeft(Math.max(1, Math.ceil((aim.at - performance.now()) / 1000)));
    tick();
    const t = setInterval(tick, 100);
    return () => clearInterval(t);
  }, [aim]);
  if (!aim) return null;
  return (
    <div role="status" className="glass-dark rise pointer-events-none fixed inset-x-0 top-20 z-30 mx-auto flex w-fit max-w-[calc(100vw-1.5rem)] items-center gap-3 rounded-2xl px-5 py-3 short:top-16">
      <span className="text-3xl font-extrabold tabular-nums">{left}</span>
      <span className="text-sm font-semibold">곧 찍어요. 동작 버튼으로 포즈를 잡아 보세요!</span>
    </div>
  );
}
