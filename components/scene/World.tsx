"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { Color, type Group } from "three";
import { BuildingModel, buildingLabelY, useWindowLights } from "./Architecture";
import { Fountain, Meadow, PlaceLabel, PlazaFloor, PlazaGarden, SpotRing, Walks, boardGeometry, furnitureMat } from "./Plaza";
import { useStore } from "@/lib/store";
import { BUILDINGS, CAMPFIRE_POS, FISHING_ENTRY, FISHING_POS, FISHING_RADIUS, GUESTBOOK_POS, LEMON_CART, NEWS_POS, ROBOT_POS, SHARE_ENTRY, SHARE_SHELF, STUDY_ZONE_POS, doorPoint, LIFE_POS, hasGarden, hasStands, hasNewsStand, hasScreen, hasYard, inGarden, inRelics, seeded, type BuildingDef } from "./layout";
import { NOTICE_BOARD } from "./Player";
import { trip } from "./Trip";
import { myPos } from "@/lib/multiplayer";
import { Npcs } from "./Npcs";
import { AnimalNpcs } from "./AnimalNpcs";
import { nightGlow } from "./materials";
import { LighthouseBeam, Villagers } from "./Villagers";
import { Landmarks } from "./Landmarks";
import { Treasures } from "./Treasures";
import { Monsters } from "./Monsters";
import { RandomScenes } from "./RandomScenes";
import { Fireworks } from "./Fireworks";
import { LotusPond } from "./LotusPond";
import { Zoo } from "./Zoo";
import { COOKING_LABEL_LIFT, CookingYard } from "./CookingYard";
import { LIBRARY_LABEL_LIFT, LibraryYard } from "./LibraryYard";
import { MATH_LABEL_LIFT, MathYard } from "./MathYard";
import { ECONOMY_LABEL_LIFT, EconomyYard } from "./EconomyYard";
import { TRIVIA_LABEL_LIFT, TriviaYard } from "./TriviaYard";
import { TourSigns } from "./TourSigns";
import { RobotGuide } from "./RobotGuide";
import { RobotYard } from "./RobotYard";
import { HISTORY_LABEL_LIFT, HistoryYard } from "./HistoryYard";
import { CodeYard } from "./CodeYard";
import { TradeHarbor } from "./TradeHarbor";
import { StudyZone } from "./StudyZone";
import { Campfire } from "./Campfire";
import { OxArena } from "./OxArena";
import { FishingPond } from "./FishingPond";
import { FestivalGround } from "./Festival";
import { shownFestival } from "@/lib/festivalNotes";
import { RetroCorner } from "./RetroCorner";
import { ReadingTree } from "./ReadingTree";
import { VILLAGERS } from "@/lib/storyChapters";
import { PizzaShop } from "./PizzaShop";
import { ScienceLab } from "./ScienceLab";
import { ANIMAL_HOMES } from "@/lib/animalNpcs";
import { ANIMALS, PEN_RADIUS, penCamera, penViewPoint } from "@/lib/animals";
import { PROMENADE_R, clearOfTransit, coastR, distToSegment, zoneOf } from "@/lib/world/map";
import { BOARD_LABEL_Y, LiveBoard } from "./LiveBoard";
import { Continents, FlightClouds, Hubs, Land, Railways, Sea, WhenNear, ZoneTracker } from "./Islands";
import { RailTraffic, VillageTraffic } from "./GroundVehicles";
import { SeaLife } from "./SeaLife";
import { Bottles, MooredBoat, SeaSports, Wake } from "./Boat";
import { SurfScene } from "./Surf";
import { SnorkelScene } from "./Snorkel";
import { SwimScene } from "./Swim";
import { DeepSea, SubmarineDock } from "./DeepSea";
import { BeachActivities, BeachShells, OceanDebris, WhaleSpots } from "./SeaActivities";
import { CLEANUP_ENTRY, SNORKEL_ENTRY, SURF_ENTRY, SWIM_ENTRY } from "@/lib/sea";
import { MyCarSpot } from "./MyCar";
import { BandStage } from "./BandStage";
import { Waves } from "./Waves";
import { StreetLamps } from "./StreetLamps";
import { FunYard } from "./FunYard";
import { clearOfLamps, lampsOf } from "./lampPlan";
import { Trees, type Tree } from "./Trees";
import { Bridge, Park } from "./Park";
import { DinoIsland } from "./DinoIsland";
import { Grass } from "./Grass";
import { Village, villageLawn } from "./Village";
import { clearOfVillage } from "./villagePlan";
import { roadside } from "@/lib/drive";
import type { Hall } from "@/lib/halls";
import { POND, POND_ENTRY, STONE_RING } from "@/lib/mindGarden";

export function World({ hall, lampsOn = false }: { hall: Hall; lampsOn?: boolean }) {
  useWindowLights(lampsOn);
  useEffect(() => {
    nightGlow.value = lampsOn ? 1 : 0;
  }, [lampsOn]);
  const tone = useStore((s) => s.bodyColor);
  // the dive is drawn far from every island, so nothing of the world above needs drawing meanwhile
  const diving = useStore((s) => s.panel === "submarine");
  return (
    <>
      <ZoneTracker />
      <DeepSea lampsOn={lampsOn} />
      <group visible={!diving}>
      <Sea />
      <SeaLife />
      <Waves />
      <Bottles />
      <WhaleSpots />
      <OceanDebris />
      <MooredBoat tone={tone} />
      <Wake />
      <SurfScene />
      <SnorkelScene />
      <SwimScene />
      <Railways />
      <RailTraffic />
      <Continents />
      <FlightClouds />
      <Landmarks />
      <Treasures />
      <OxArena />
      <RandomScenes />
      <Fireworks />
      <StreetLamps hall={hall} lampsOn={lampsOn} />
      <WhenNear zone="village">
        <Home hall={hall} lampsOn={lampsOn} />
        <Bridge />
        <SeaSports tone={tone} />
        <SubmarineDock tone={tone} />
        <BeachActivities />
        <BeachShells />
      </WhenNear>
      <WhenNear zone="park">
        <Park lampsOn={lampsOn} />
        <Villagers zone="park" />
      </WhenNear>
      <WhenNear zone="dino">
        <DinoIsland lampsOn={lampsOn} />
      </WhenNear>
      </group>
    </>
  );
}

/** The village island with the campus in its middle. */
function Home({ hall, lampsOn }: { hall: Hall; lampsOn: boolean }) {
  const free = useMemo(() => openLawn(hall), [hall]);
  const festival = useMemo(shownFestival, []);
  const trees = useMemo(() => {
    const list = villageTrees(hall, free);
    // the wood joins in: blossom in spring, autumn leaves for Halloween
    const kind: Tree["kind"] | null = festival?.id === "blossom" ? "blossom" : festival?.id === "halloween" ? "autumn" : null;
    return kind ? list.map((t) => (t.kind === "broad" || t.kind === "blossom" || t.kind === "autumn" ? { ...t, kind } : t)) : list;
  }, [hall, free, festival]);
  const snowy = festival?.id === "snow";
  useEffect(() => {
    roadside.set("trees", trees.map((t) => [t.x, t.z, 0.35 * t.s]));
    roadside.set("lamps", lampsOf("village", hall).map((l) => [l.x, l.z, 0.2]));
    return () => roadside.clear();
  }, [trees, hall]);
  const grass = useMemo(() => natural(hall.theme.ground, "#76793a", 0.93), [hall]);
  return (
    <>
      <Land zone={zoneOf("village")} grass={grass} snowy={snowy} />
      <Grass free={free} tint={grass} snowy={snowy} />
      <PlazaFloor accent={hall.accent} snowy={snowy} />
      <PlazaGarden accent={hall.accent} />
      <Meadow accent={hall.accent} free={free} snowy={snowy} />
      <Walks snowy={snowy} />
      <Village hall={hall} lampsOn={lampsOn} />
      <VillageTraffic />
      <MyCarSpot />
      <Hubs zone="village" />
      <Fountain />
      {BUILDINGS.map((b) => (
        <Building key={b.id} b={b} labelY={hall.kind === "feed" && b.lot === "north" ? BOARD_LABEL_Y : buildingLabelY(b) + (COOKING_LABEL_LIFT[b.id] ?? LIBRARY_LABEL_LIFT[b.id] ?? MATH_LABEL_LIFT[b.id] ?? HISTORY_LABEL_LIFT[b.id] ?? ECONOMY_LABEL_LIFT[b.id] ?? TRIVIA_LABEL_LIFT[b.id] ?? 0)} />
      ))}
      {hall.kind === "feed" && <LiveBoard hall={hall} />}
      <NoticeBoard />
      <GuestbookBoard />
      <StudyZone lampsOn={lampsOn} />
      <Campfire lampsOn={lampsOn} />
      <FishingPond lampsOn={lampsOn} />
      <RetroCorner lampsOn={lampsOn} />
      <ReadingTree lampsOn={lampsOn} leaves={hall.theme.leaves} />
      <PizzaShop lampsOn={lampsOn} />
      <BandStage lampsOn={lampsOn} />
      <ScienceLab lampsOn={lampsOn} />
      <Trees items={trees} leaves={hall.theme.leaves} snowy={snowy} />
      <FunYard hall={hall} />
      <FestivalGround free={free} lampsOn={lampsOn} />
      <Npcs hall={hall} />
      <AnimalNpcs zone="village" />
      <Villagers zone="village" />
      <LighthouseBeam lampsOn={lampsOn} />
      <Monsters />
      {hall.kind === "zoo" && <Zoo />}
      {hall.kind === "meditation" && <LotusPond lampsOn={lampsOn} />}
      {hall.kind === "cooking" && <CookingYard />}
      {hall.kind === "library" && <LibraryYard />}
      {hall.kind === "history" && <HistoryYard />}
      {hall.kind === "economy" && (
        <>
          <EconomyYard />
          <TradeHarbor />
        </>
      )}
      {hall.kind === "trivia" && <TriviaYard />}
      {hall.kind === "tour" && <TourSigns />}
      {hall.kind === "math" && <MathYard />}
      {hall.id === "coding" && <CodeYard />}
      {hall.kind === "ai" && (
        <>
          <RobotGuide />
          <RobotYard />
        </>
      )}
      {hasScreen(hall) && <LiveBoard hall={hall} />}
    </>
  );
}

/** Pull a bright theme colour toward a natural one, so grass looks like grass but each hall keeps its tint. */
function natural(theme: string, real: string, k: number) {
  return `#${new Color(theme).lerp(new Color(real), k).getHexString()}`;
}

/** Does the line from the camera to the walker run through this building? */
function between(b: BuildingDef, x: number, z: number) {
  if (trip.current) return false;
  for (let k = 0.1; k < 1; k += 0.1) if (Math.abs(x + (myPos.x - x) * k - b.pos[0]) < b.size[0] / 2 - 0.4 && Math.abs(z + (myPos.z - z) * k - b.pos[1]) < b.size[2] / 2 - 0.4) return Math.hypot(x - myPos.x, z - myPos.z) < 20;
  return false;
}

function Building({ b, labelY }: { b: BuildingDef; labelY: number }) {
  const [dx, dz] = doorPoint(b);
  const nearby = useStore((s) => s.nearby === b.id);
  const model = useRef<Group>(null);
  // the camera trails south of the walker, so behind a building it would end up inside the roof
  useFrame(({ camera }) => {
    const inside = Math.abs(camera.position.x - b.pos[0]) < b.size[0] / 2 + 1 && Math.abs(camera.position.z - b.pos[1]) < b.size[2] / 2 + 2;
    if (model.current) model.current.visible = !inside && !between(b, camera.position.x, camera.position.z);
  });
  return (
    <group>
      <group ref={model}>
        <BuildingModel b={b} />
      </group>
      <PlaceLabel position={[b.pos[0] + b.door[0] * 1.5, labelY, b.pos[1] + b.door[1] * 1.5]} scale={22}>
        <span>{b.emoji}</span> {b.label}
      </PlaceLabel>
      <SpotRing at={[dx, dz]} near={nearby} />
    </group>
  );
}

const noticeGeo = boardGeometry("#34434b");
const guestbookGeo = boardGeometry("#24453c");

function NoticeBoard() {
  const near = useStore((s) => s.nearby === "plaza");
  return (
    <group>
      <group position={[NOTICE_BOARD[0], 0, NOTICE_BOARD[1]]} rotation={[0, -0.4, 0]}>
        <mesh geometry={noticeGeo} material={furnitureMat} castShadow />
        <Html position={[0, 1.6, 0.1]} transform distanceFactor={4} zIndexRange={[3, 0]} style={{ pointerEvents: "none" }}>
          <div className="w-[180px] text-center text-[24px] font-bold leading-tight text-[#f3efe2]">안내판</div>
        </Html>
      </group>
      <SpotRing at={[NOTICE_BOARD[0], NOTICE_BOARD[1] + 1.0]} r={0.95} near={near} />
    </group>
  );
}

function GuestbookBoard() {
  const near = useStore((s) => s.nearby === "guestbook");
  return (
    <group>
      <group position={[GUESTBOOK_POS[0], 0, GUESTBOOK_POS[1]]} rotation={[0, 0.4, 0]}>
        <mesh geometry={guestbookGeo} material={furnitureMat} castShadow />
        <Html position={[0, 1.6, 0.1]} transform distanceFactor={4} zIndexRange={[3, 0]} style={{ pointerEvents: "none" }}>
          <div className="w-[180px] text-center text-[24px] font-bold leading-tight text-[#f3efe2]">방명록</div>
        </Html>
      </group>
      <SpotRing at={[GUESTBOOK_POS[0], GUESTBOOK_POS[1] + 1.0]} r={0.95} near={near} />
    </group>
  );
}

/** Lawn that is free for shrubs and flowers: off the walks, buildings and activity corners. */
function openLawn(hall: Hall) {
  const lawn = villageLawn(hasYard(hall));
  return (x: number, z: number) =>
    Math.hypot(x, z) > 11.6 &&
    lawn(x, z, 0.7) &&
    !(Math.abs(x) < 4 && z > 0 && z < 26) &&
    BUILDINGS.every((b) => {
      const [dx, dz] = doorPoint(b);
      const inside = Math.abs(x - b.pos[0]) < b.size[0] / 2 + 1.4 && Math.abs(z - b.pos[1]) < b.size[2] / 2 + 1.4;
      return !inside && distToSegment(x, z, [0, 0], [dx, dz]) > 2.4 && Math.hypot(x - dx, z - dz) > 2.6;
    }) &&
    Math.hypot(x - STUDY_ZONE_POS[0], z - STUDY_ZONE_POS[1]) > 6 &&
    Math.hypot(x - CAMPFIRE_POS[0], z - CAMPFIRE_POS[1]) > 5 &&
    !nearPond(x, z, 1.5) &&
    VILLAGERS.every((v) => v.zone !== "village" || (Math.hypot(x - v.at[0], z - v.at[1]) > 1.2 && Math.hypot(x - v.spot[0], z - v.spot[1]) > 1.4)) &&
    !(hasYard(hall) && (Math.hypot(x, z - POND[1]) < STONE_RING + 1.1 || Math.hypot(x, z - POND_ENTRY[1]) < 2)) &&
    !(hasGarden(hall) && inGarden(x, z, 0.6)) &&
    !(hall.kind === "economy" && distToSegment(x, z, LEMON_CART, [LEMON_CART[0], LEMON_CART[1] + 6]) < 3.4) &&
    !(hall.kind === "library" && distToSegment(x, z, SHARE_SHELF, SHARE_ENTRY) < 3) &&
    !(hall.kind === "history" && inRelics(x, z, 0.6)) &&
    !(hasStands(hall) && distToSegment(x, z, ROBOT_POS, [ROBOT_POS[0], ROBOT_POS[1] + 6]) < 3) &&
    !(hasNewsStand(hall) && distToSegment(x, z, NEWS_POS, [NEWS_POS[0], NEWS_POS[1] + 6]) < 3) &&
    !(hall.kind === "math" && distToSegment(x, z, LIFE_POS, [LIFE_POS[0], LIFE_POS[1] + 6]) < 3.4) &&
    !(hall.kind === "zoo" &&
      ANIMALS.some((a) => {
        const [vx, vz] = penViewPoint(a);
        return Math.hypot(x - a.pen[0], z - a.pen[1]) < PEN_RADIUS + 1.5 || Math.hypot(x - vx, z - vz) < 2.5 || distToSegment(x, z, a.pen, penCamera(a)) < 2.4;
      }));
}

/** A villager waiting there, or in the camera's view of the two of you. */
const nearVillager = (x: number, z: number, gap: number) =>
  VILLAGERS.some((v) => v.zone === "village" && distToSegment(x, z, v.at, [v.spot[0], v.spot[1] + 6]) < gap);

/** Trees of the village: a loose wood on the lawn, and blossom trees lining the promenade. */
function villageTrees(hall: Hall, free: (x: number, z: number) => boolean): Tree[] {
  const rnd = seeded(42);
  const lawn = villageLawn(hasYard(hall));
  const lamps = lampsOf("village", hall);
  const out: Tree[] = [];
  for (let deg = 66; deg < 370; deg += 8) {
    const a = (deg * Math.PI) / 180;
    // on the far side of the promenade from the camera, so they never hide the walker
    const r = PROMENADE_R + (Math.sin(a) < 0 ? 3.6 : -3.4);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (free(x, z) && !nearVillager(x, z, 2.8) && lawn(x, z, 1.3) && clearOfLamps(lamps, x, z)) out.push({ x, z, s: 0.95 + rnd() * 0.3, kind: "blossom", rot: rnd() * 6 });
  }
  for (let guard = 0; out.length < 170 && guard < 9000; guard++) {
    const a = rnd() * Math.PI * 2;
    const r = 15 + Math.sqrt(rnd()) * 52;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    // keep the view from the starting point open
    if ((z > 8 && z < 34 && Math.abs(x) < 12) || !free(x, z) || !lawn(x, z, 1.8) || !clearOfLamps(lamps, x, z) || nearVillager(x, z, 2.8)) continue;
    // open grass where animals roam, so trees do not hide them
    if (ANIMAL_HOMES.some((h) => h.zone === "village" && Math.hypot(h.home[0] - x, h.home[1] + 1.5 - z) < h.roam + 2)) continue;
    if (out.some((t) => Math.hypot(t.x - x, t.z - z) < 2.2)) continue;
    const k = rnd();
    out.push({ x, z, s: 0.7 + rnd() * 0.6, kind: k < 0.42 ? "pine" : k < 0.8 ? "broad" : k < 0.9 ? "autumn" : "blossom", rot: rnd() * 6 });
  }
  const village = zoneOf("village");
  const beachEntries = [SURF_ENTRY, SNORKEL_ENTRY, SWIM_ENTRY, CLEANUP_ENTRY];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rnd() * 0.12;
    const r = coastR(village, a) - 6.4;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (
      clearOfVillage(x, z, 1.5) &&
      clearOfTransit(x, z, 1.5) &&
      Math.abs(x) > 4 &&
      !nearVillager(x, z, 2.8) &&
      beachEntries.every(([bx, bz]) => Math.hypot(x - bx, z - bz) > 3.8)
    ) {
      out.push({ x, z, s: 0.95 + rnd() * 0.4, kind: "palm", rot: rnd() * 6 });
    }
  }
  return out;
}

/** On the pond, its deck, or where the camera stands behind someone fishing. */
function nearPond(x: number, z: number, gap: number) {
  const [px, pz] = FISHING_POS;
  return Math.hypot(x - px, z - pz) < FISHING_RADIUS + gap || distToSegment(x, z, [px, pz], [FISHING_ENTRY[0], FISHING_ENTRY[1] - 6]) < 3 + gap;
}
