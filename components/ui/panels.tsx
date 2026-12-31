"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { BUILDINGS, CAMPFIRE_POS } from "@/components/scene/layout";
import { boardBoat, goAshore } from "@/components/scene/Boat";
import { getOut, startDriving } from "@/components/scene/MyCar";
import { teleportRequest } from "@/components/scene/Player";
import type { AiRoom } from "@/lib/aiLessons";
import { AI_STATUS } from "@/lib/aiNotes";
import { ANIMALS } from "@/lib/animals";
import { heldInstrument, useBand } from "@/lib/band";
import { bandStatus } from "@/lib/bandNotes";
import { BOOK_STATUS } from "@/lib/books";
import { CODE_STATUS } from "@/lib/codeNotes";
import { COOK_STATUS } from "@/lib/cook";
import { ECON_STATUS } from "@/lib/econ";
import { EXTRA_STATUS } from "@/lib/extras/notes";
import { FESTIVAL_STATUS } from "@/lib/festivalNotes";
import { FISHING_STATUS } from "@/lib/fishing";
import { hallCourseIds, type Hall } from "@/lib/halls";
import { HISTORY_STATUS } from "@/lib/history";
import { LAB_STATUS } from "@/lib/lab";
import { LANDMARKS } from "@/lib/landmarks";
import { LIBRARY_STATUS } from "@/lib/library";
import { GOLF_STATUS } from "@/lib/leisure";
import type { MathRoom } from "@/lib/mathGames";
import { MATH_STATUS } from "@/lib/mathNotes";
import { PIZZA_STATUS } from "@/lib/pizza";
import { RETRO_STATUS } from "@/lib/retro";
import { CLEANUP_STATUS, DIVE_STATUS, SNORKEL_STATUS, SURF_STATUS, SWIM_STATUS } from "@/lib/seaPlay";
import { DINO_STATUS, FOSSIL_STATUS, NEST_STATUS, TRACK_STATUS } from "@/lib/dinoPlay";
import { dinoOf } from "@/lib/dinosaurs";
import { useStore } from "@/lib/store";
import { villagerOf, type VillagerId } from "@/lib/storyChapters";
import { TRIVIA_STATUS } from "@/lib/trivia";
import { useStudy } from "@/lib/study";
import { TOUR_STATUS } from "@/lib/tour";
import { zoneOf } from "@/lib/world/map";
import { useZone } from "@/lib/zone";
import { KEEPER_STATUS } from "@/lib/zooNotes";
import { AccountPanel } from "./AccountPanel";
import { DailyPanel } from "./DailyPanel";
import { PlazaPanel } from "./PlazaPanel";
import { RankingPanel } from "./RankingPanel";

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
const JournalPanel = dynamic(() => import("./JournalPanel").then((m) => m.JournalPanel), { ssr: false });
const LotusPanel = dynamic(() => import("./LotusPanel").then((m) => m.LotusPanel), { ssr: false });
const SoundPanel = dynamic(() => import("./MeditationPanels").then((m) => m.SoundPanel), { ssr: false });
const FeedPanel = dynamic(() => import("./FeedPanel").then((m) => m.FeedPanel), { ssr: false });
const AiPanel = dynamic(() => import("./AiPanel").then((m) => m.AiPanel), { ssr: false });
const MathPanel = dynamic(() => import("./MathPanel").then((m) => m.MathPanel), { ssr: false });
const TurtlePanel = dynamic(() => import("./TurtlePanel").then((m) => m.TurtlePanel), { ssr: false });
const AlgoPanel = dynamic(() => import("./AlgoPanel").then((m) => m.AlgoPanel), { ssr: false });
const ModulesPanel = dynamic(() => import("./ModulesPanel").then((m) => m.ModulesPanel), { ssr: false });
const TrainPlay = dynamic(() => import("./TrainPlay").then((m) => m.TrainPlay), { ssr: false });
const HallPanel = dynamic(() => import("./HallPanel").then((m) => m.HallPanel), { ssr: false });
const GuestbookPanel = dynamic(() => import("./GuestbookPanel").then((m) => m.GuestbookPanel), { ssr: false });
const StudyPanel = dynamic(() => import("./StudyPanel").then((m) => m.StudyPanel), { ssr: false });
const MonsterPanel = dynamic(() => import("./MonsterPanel").then((m) => m.MonsterPanel), { ssr: false });
const FishingPanel = dynamic(() => import("./FishingPanel").then((m) => m.FishingPanel), { ssr: false });
const GolfPanel = dynamic(() => import("./GolfPanel").then((m) => m.GolfPanel), { ssr: false });
const SurfPanel = dynamic(() => import("./SurfPanel").then((m) => m.SurfPanel), { ssr: false });
const SnorkelPanel = dynamic(() => import("./SnorkelPanel").then((m) => m.SnorkelPanel), { ssr: false });
const ReefBookPanel = dynamic(() => import("./SnorkelPanel").then((m) => m.ReefBookPanel), { ssr: false });
const DivePanel = dynamic(() => import("./DivePanel").then((m) => m.DivePanel), { ssr: false });
const DeepBookPanel = dynamic(() => import("./DivePanel").then((m) => m.DeepBookPanel), { ssr: false });
const SwimPanel = dynamic(() => import("./SwimPanel").then((m) => m.SwimPanel), { ssr: false });
const SeaCleanPanel = dynamic(() => import("./SeaCleanPanel").then((m) => m.SeaCleanPanel), { ssr: false });
const DinoPanel = dynamic(() => import("./DinoPanels").then((m) => m.DinoPanel), { ssr: false });
const DinoBookPanel = dynamic(() => import("./DinoPanels").then((m) => m.DinoBookPanel), { ssr: false });
const FossilPanel = dynamic(() => import("./DinoPanels").then((m) => m.FossilPanel), { ssr: false });
const HatcheryPanel = dynamic(() => import("./DinoNestPanels").then((m) => m.HatcheryPanel), { ssr: false });
const TrackPanel = dynamic(() => import("./DinoNestPanels").then((m) => m.TrackPanel), { ssr: false });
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
const CookPanel = dynamic(() => import("./CookPanel").then((m) => m.CookPanel), { ssr: false });
const KitchenSensePanel = dynamic(() => import("./KitchenSensePanel").then((m) => m.KitchenSensePanel), { ssr: false });
const CookbookPanel = dynamic(() => import("./CookbookPanel").then((m) => m.CookbookPanel), { ssr: false });
const StoriesPanel = dynamic(() => import("./StoriesPanel").then((m) => m.StoriesPanel), { ssr: false });
const GuidePanel = dynamic(() => import("./GuidePanel").then((m) => m.GuidePanel), { ssr: false });
const LibrarianPanel = dynamic(() => import("./LibrarianPanel").then((m) => m.LibrarianPanel), { ssr: false });
const MyBooksPanel = dynamic(() => import("./MyBooksPanel").then((m) => m.MyBooksPanel), { ssr: false });
const StallPanel = dynamic(() => import("./StallPanel").then((m) => m.StallPanel), { ssr: false });
const SavingPanel = dynamic(() => import("./SavingPanel").then((m) => m.SavingPanel), { ssr: false });
const PortPanel = dynamic(() => import("./PortPanel").then((m) => m.PortPanel), { ssr: false });
const EconNewsPanel = dynamic(() => import("./EconNewsPanel").then((m) => m.EconNewsPanel), { ssr: false });
const MyShopPanel = dynamic(() => import("./MyShopPanel").then((m) => m.MyShopPanel), { ssr: false });
const EconNotePanel = dynamic(() => import("./EconNotePanel").then((m) => m.EconNotePanel), { ssr: false });
const ExtraPanel = dynamic(() => import("./extras/ExtraPanel").then((m) => m.ExtraPanel), { ssr: false });
const TriviaPanel = dynamic(() => import("./TriviaPanel").then((m) => m.TriviaPanel), { ssr: false });
const GuessPanel = dynamic(() => import("./GuessPanel").then((m) => m.GuessPanel), { ssr: false });
const TriviaNotePanel = dynamic(() => import("./TriviaNotePanel").then((m) => m.TriviaNotePanel), { ssr: false });
const FestivalPanel = dynamic(() => import("./FestivalPanel").then((m) => m.FestivalPanel), { ssr: false });
const CountriesPanel = dynamic(() => import("./TourPanels").then((m) => m.CountriesPanel), { ssr: false });
const MyTripPanel = dynamic(() => import("./TourPanels").then((m) => m.MyTripPanel), { ssr: false });
const PackingPanel = dynamic(() => import("./PackingPanel").then((m) => m.PackingPanel), { ssr: false });
const TimeTripPanel = dynamic(() => import("./TimeTripPanel").then((m) => m.TimeTripPanel), { ssr: false });
const RelicPanel = dynamic(() => import("./RelicPanel").then((m) => m.RelicPanel), { ssr: false });
const TimelinePanel = dynamic(() => import("./TimelinePanel").then((m) => m.TimelinePanel), { ssr: false });
const RoadmapPanel = dynamic(() => import("./RoadmapPanel").then((m) => m.RoadmapPanel), { ssr: false });
const RobotPanel = dynamic(() => import("./RobotPanel").then((m) => m.RobotPanel), { ssr: false });
const MyRoomPanel = dynamic(() => import("./MyRoomPanel").then((m) => m.MyRoomPanel), { ssr: false });

const MIND_STATUS = "🧘 명상 중";

type PanelEntry = {
  /** The window. `id` is what follows the colon ("eiffel" in "landmark:eiffel"), or "" without one. */
  open?: (panel: string, hall: Hall, id: string) => ReactNode;
  /** Does something at once instead of opening a window. */
  act?: () => void;
  /** Words on the enter button when you stand there. Buildings bring their own label from lib/halls.ts. */
  label?: string | ((id: string) => string | undefined);
  /** The verb after the label; "들어가기" when left out. */
  action?: string;
  /** What friends see over your head while it is open. */
  status?: string | (() => string);
};

const emojiName = (x?: { emoji: string; name: string }) => x && `${x.emoji} ${x.name}`;

/**
 * Every window and every place you can step into, by panel name. To add one, add a row here:
 * the HUD opens it, words its enter button and tells friends what you are doing from this table.
 * A name that ends in ":" covers a whole family, such as "landmark:eiffel".
 */
const PANELS: Record<string, PanelEntry> = {
  // buildings
  course: { open: (_, hall) => hall.courseId && <CoursePanel courseIds={hallCourseIds(hall)} /> },
  games: { open: () => <GamesPanel /> },
  hall: { open: () => <HallPanel /> },
  shop: { open: () => <ShopPanel /> },
  portal: { open: () => <PortalPanel />, action: "이동하기" },
  zoobook: { open: () => <ZooBookPanel /> },
  breath: { open: () => <BreathPanel />, status: MIND_STATUS },
  sound: { open: () => <SoundPanel />, status: MIND_STATUS },
  journal: { open: () => <JournalPanel /> },
  cook: { open: () => <CookPanel />, status: COOK_STATUS },
  kitchen: { open: () => <KitchenSensePanel />, status: COOK_STATUS },
  cookbook: { open: () => <CookbookPanel /> },
  stories: { open: () => <StoriesPanel key="stories" />, status: LIBRARY_STATUS },
  "stories:": { open: (panel, _h, id) => <StoriesPanel key={panel} id={id} />, status: LIBRARY_STATUS },
  librarian: { open: () => <LibrarianPanel />, status: LIBRARY_STATUS },
  mybooks: { open: () => <MyBooksPanel key="mybooks" /> },
  "mybooks:": { open: (panel, _h, id) => <MyBooksPanel key={panel} id={id} /> },
  guide: { open: () => <GuidePanel key="guide" />, label: "📚 책 소개 책장", action: "둘러보기", status: LIBRARY_STATUS },
  "guide:": { open: (panel, _h, id) => <GuidePanel key={panel} id={id} />, status: LIBRARY_STATUS },
  timetrip: { open: () => <TimeTripPanel />, status: HISTORY_STATUS },
  relic: { open: () => <RelicPanel />, status: HISTORY_STATUS },
  timeline: { open: () => <TimelinePanel />, status: HISTORY_STATUS },
  trivia: { open: () => <TriviaPanel key="trivia" />, status: TRIVIA_STATUS },
  "trivia:": { open: (panel, _h, id) => <TriviaPanel key={panel} start={id} />, status: TRIVIA_STATUS },
  guess: { open: () => <GuessPanel />, status: TRIVIA_STATUS },
  trivianote: { open: () => <TriviaNotePanel /> },
  lotus: { open: () => <LotusPanel />, label: "🪷 마음 연못", action: "들여다보기" },
  stall: { open: () => <StallPanel />, status: ECON_STATUS },
  decade: { open: () => <SavingPanel />, status: ECON_STATUS },
  "econ:port": { open: () => <PortPanel />, label: "⛵ 무역항", action: "항해하기", status: ECON_STATUS },
  "econ:now": { open: () => <EconNewsPanel />, label: "📈 경제 소식실", action: "소식 보기", status: ECON_STATUS },
  "econ:shop": { open: () => <MyShopPanel />, label: "🍋 내 가게", action: "꾸미기", status: ECON_STATUS },
  econnote: { open: () => <EconNotePanel />, status: ECON_STATUS },
  "feed:": {
    open: (panel, hall, id) => <FeedPanel key={panel} id={id} fallbackTitle={hall.buildings.find((b) => b.panel === panel)?.label ?? "정보"} />,
  },
  "ai:play": { open: () => <AiPanel key="play" room="play" />, label: "🐕 로봇 놀이터", action: "놀기", status: AI_STATUS },
  "ai:now": { open: () => <AiPanel key="now" room="now" />, label: "📡 AI 소식실", action: "소식 보기", status: AI_STATUS },
  "ai:robot": { open: () => <RobotPanel />, label: "🤖 내 로봇", action: "꾸미기" },
  "ai:": { open: (panel, _h, id) => <AiPanel key={panel} room={id as AiRoom} />, status: AI_STATUS },
  "math:life": { open: () => <MathPanel key="life" room="life" />, label: "🛒 생활 수학 장터", status: MATH_STATUS },
  "math:": { open: (panel, _h, id) => <MathPanel key={panel} room={id as MathRoom} />, status: MATH_STATUS },

  "code:turtle": { open: () => <TurtlePanel />, label: "🐢 거북이 그림 공방", action: "그리기", status: CODE_STATUS },
  "code:algo": { open: () => <AlgoPanel />, label: "📊 눈으로 보는 알고리즘", action: "보기", status: CODE_STATUS },
  "code:modules": { open: () => <ModulesPanel />, label: "📦 파이썬 모듈 책장", action: "둘러보기", status: CODE_STATUS },
  train: { open: () => <TrainPlay onBack={() => useStore.getState().setPanel(null)} />, status: CODE_STATUS },

  countries: { open: () => <CountriesPanel key="countries" />, status: TOUR_STATUS },
  "country:": { open: (panel, _h, id) => <CountriesPanel key={panel} id={id} />, status: TOUR_STATUS },
  packing: { open: () => <PackingPanel key="packing" />, status: TOUR_STATUS },
  "packing:": { open: (panel, _h, id) => <PackingPanel key={panel} id={id} />, status: TOUR_STATUS },
  mytrip: { open: () => <MyTripPanel />, status: TOUR_STATUS },

  // around the plaza
  plaza: { open: () => <PlazaPanel />, label: "📋 안내판", action: "읽기" },
  guestbook: { open: () => <GuestbookPanel />, label: "✍️ 방명록 칠판", action: "열기" },
  study: { open: () => <StudyPanel />, label: "📖 3D 독서실", action: "앉아 공부하기" },
  campfire: {
    // sits the avatar right next to the logs and starts 불멍
    act: () => {
      teleportRequest.current = [CAMPFIRE_POS[0] - 2.35, CAMPFIRE_POS[1]];
      useStudy.getState().startCampfire();
    },
    label: "🔥 모닥불 불멍",
    action: "앉아 불멍하기",
  },
  monster: { open: () => <MonsterPanel />, label: "👾 복습 몬스터와", action: "대결하기" },
  band: {
    open: () => <BandPanel />,
    label: "🎵 합주 무대에서",
    action: "연주하기",
    status: () => bandStatus(heldInstrument(useBand.getState(), useStore.getState().owned)),
  },

  // in the village
  fishing: { open: () => <FishingPanel />, label: "🎣 낚시터", action: "낚시하기", status: FISHING_STATUS },
  retro: { open: () => <RetroPanel />, label: "🪀 추억의 놀이마당", action: "놀기", status: RETRO_STATUS },
  books: { open: () => <BooksPanel />, label: "📖 그림책 나무", action: "책 읽기", status: BOOK_STATUS },
  pizza: { open: () => <PizzaPanel />, label: "🍕 피자 가게", status: PIZZA_STATUS },
  lab: { open: () => <LabPanel />, label: "🧪 과학 실험실", status: LAB_STATUS },
  "lab:": { open: () => <LabPanel />, status: LAB_STATUS },
  fun: { open: (_, hall) => <ExtraPanel key="fun" hall={hall} />, label: "🪁 체험 마당", action: "둘러보기", status: EXTRA_STATUS },
  "fun:": { open: (panel, hall, id) => <ExtraPanel key={panel} hall={hall} start={id} />, status: EXTRA_STATUS },
  festival: { open: () => <FestivalPanel />, label: "🎪 축제 마당", action: "구경하기", status: FESTIVAL_STATUS },
  myroom: { open: () => <MyRoomPanel />, label: "🏠 내 방" },
  "villager:": {
    open: (panel, _, id) => <VillagerPanel key={panel} id={id as VillagerId} />,
    label: (id) => emojiName(villagerOf(id as VillagerId)),
    action: "만나기",
  },
  "animal:": { open: (_p, _h, id) => <AnimalPanel id={id} />, label: (id) => emojiName(ANIMALS.find((a) => a.id === id)), action: "구경하기", status: KEEPER_STATUS },

  // sea, play island and dinosaur island
  boat: { act: boardBoat, label: "⛵ 배", action: "타기" },
  ashore: { act: goAshore, label: () => `🏝️ ${zoneOf(useZone.getState().here).name}에`, action: "내리기" },
  surf: { open: () => <SurfPanel />, label: "🏄 서핑", action: "하기", status: SURF_STATUS },
  snorkel: { open: () => <SnorkelPanel />, label: "🤿 산호초 스노클링", action: "하기", status: SNORKEL_STATUS },
  submarine: { open: () => <DivePanel />, label: "🌊 잠수함", action: "타기", status: DIVE_STATUS },
  swim: { open: () => <SwimPanel />, label: "🏊 바다 수영 레이스", action: "하기", status: SWIM_STATUS },
  cleanup: { open: () => <SeaCleanPanel />, label: "🐚 바다 정화 · 조개 도감", action: "열기", status: CLEANUP_STATUS },
  "dino:": { open: (_p, _h, id) => <DinoPanel id={id} />, label: (id) => emojiName(dinoOf(id)), action: "관찰하기", status: DINO_STATUS },
  dinobook: { open: () => <DinoBookPanel />, label: "🦕 공룡 도감", action: "열기", status: DINO_STATUS },
  fossil: { open: () => <FossilPanel />, label: "🦴 화석 발굴터", action: "발굴하기", status: FOSSIL_STATUS },
  eggs: { open: () => <HatcheryPanel />, label: "🥚 공룡 알 부화장", action: "알 돌보기", status: NEST_STATUS },
  "track:": { open: (panel, _h, id) => <TrackPanel key={panel} index={Number(id)} />, label: "🐾 수상한 발자국", action: "살펴보기", status: TRACK_STATUS },
  golf: { open: () => <GolfPanel />, label: "⛳ 파크 골프", action: "치기", status: GOLF_STATUS },
  "golf:": { open: () => <GolfPanel />, label: (hole) => `⛳ ${hole}번 홀에서`, action: "치기", status: GOLF_STATUS },

  // travel
  drive: { act: startDriving, label: "🚗 내 차", action: "운전하기" },
  "drive-stop": { act: getOut, label: "🚗 차에서", action: "내리기" },
  travel: { open: () => <TravelPanel key="travel" via="travel" /> },
  station: { open: () => <TravelPanel key="station" via="station" />, label: "🚆 기차역에서", action: "떠나기" },
  airport: { open: () => <TravelPanel key="airport" via="airport" />, label: "✈️ 공항에서", action: "떠나기" },
  "landmark:": { open: (_p, _h, id) => <LandmarkPanel id={id} />, label: (id) => emojiName(LANDMARKS.find((l) => l.id === id)), action: "구경하기" },

  // opened from buttons
  daily: { open: () => <DailyPanel /> },
  account: { open: () => <AccountPanel /> },
  ranking: { open: () => <RankingPanel /> },
  roadmap: { open: () => <RoadmapPanel /> },
  passport: { open: () => <PassportPanel tab="passport" /> },
  album: { open: () => <PassportPanel tab="album" /> },
  postcard: { open: () => <PostcardPanel /> },
  story: { open: () => <StoryBookPanel /> },
  fishbook: { open: () => <FishBookPanel /> },
  reefbook: { open: () => <ReefBookPanel /> },
  deepbook: { open: () => <DeepBookPanel /> },
};

/** "landmark:eiffel" → ["landmark:", "eiffel"], "shop" → ["shop", ""] */
function split(panel: string): [string, string] {
  const at = panel.indexOf(":") + 1;
  return at ? [panel.slice(0, at), panel.slice(at)] : [panel, ""];
}

export function panelOf(panel: string | null): PanelEntry | undefined {
  return panel ? (PANELS[panel] ?? PANELS[split(panel)[0]]) : undefined;
}

export function renderPanel(panel: string, hall: Hall): ReactNode {
  return panelOf(panel)?.open?.(panel, hall, split(panel)[1]);
}

/** What the enter button says at the spot you stand on. */
export function promptFor(nearby: string): string {
  const { label, action = "들어가기" } = panelOf(nearby) ?? {};
  const building = BUILDINGS.find((b) => b.id === nearby);
  const place = (typeof label === "function" ? label(split(nearby)[1]) : label) ?? (building ? `${building.emoji} ${building.label}` : "");
  return `${place} ${action}`;
}

export function panelStatus(panel: string | null): string | null {
  const status = panelOf(panel)?.status;
  return (typeof status === "function" ? status() : status) ?? null;
}

/** The windows people open first. */
export function preloadPanels() {
  void import("./TravelPanels");
  void import("./CoursePanel");
  void import("./GamesPanel");
  void import("./HallPanel");
  void import("./StudyPanel");
}
