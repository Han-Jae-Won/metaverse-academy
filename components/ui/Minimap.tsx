"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Map as MapIcon } from "lucide-react";
import { BUILDINGS, CAMPFIRE_POS, FISHING_POS, FISHING_RADIUS, FOUNTAIN_RADIUS, GUESTBOOK_POS, PENS, STUDY_ZONE_POS, doorPoint } from "@/components/scene/layout";
import { ANIMALS } from "@/lib/animals";
import { moveTarget, NOTICE_BOARD } from "@/components/scene/Player";
import { npcPositions } from "@/components/scene/Npcs";
import { animalSpots } from "@/components/scene/AnimalNpcs";
import { monsterSpots } from "@/components/scene/Monsters";
import { myPos, peerPositions, usePeers } from "@/lib/multiplayer";
import { today, useStore } from "@/lib/store";
import { LANDMARKS, ringRoads } from "@/lib/landmarks";
import { HALF_HOLE, HOLES, teeOf } from "@/lib/golf";
import { CLUBHOUSE, GOLF_ENTRY, MAZE, PARK, PITCH, TRAMPOLINES } from "@/lib/park";
import { BRIDGE, HUBS, JETTY, PROMENADE_GAP, PROMENADE_R, RAIL_LINES, coastR, onLand, runwayEnds, villageLanes, zoneAt, zoneOf, type Vec2 } from "@/lib/world/map";
import { BAND_POS } from "@/lib/bandNotes";
import { BOOK_POS, CAROUSEL, FERRIS, FESTIVAL_POS, FUN_POS, HOUSES, LAB_POS, MY_HOUSE, PARASOLS, PIZZA_POS, RETRO_POS, STALLS, WINDMILL } from "@/components/scene/villagePlan";
import { BERTH, CLEANUP_ENTRY, SNORKEL_ENTRY, SUB_BERTH, SURF_ENTRY, SWIM_ENTRY, bottlesOf, debrisOf, shellsOf, whalesOf } from "@/lib/sea";
import { bottlesGotToday, debrisGotToday, shellsGotToday, useSea, whalesGotToday } from "@/lib/seaPlay";
import { storyTarget, useStory } from "@/lib/story";
import { treasureGotToday, treasureSpots, useAdventure } from "@/lib/adventure";
import { festivalSpots } from "@/components/scene/festivalSpots";
import { myCar, useDrive } from "@/lib/drive";
import { festivalOn } from "@/lib/festival";
import { foundToday, useFestival } from "@/lib/festivalNotes";
import { DINOSAURS, DINO_CAMP_POS, DINO_LANES, FOSSIL_ENTRY, GEYSERS, LAGOON_POS, LAGOON_RADIUS, NEST_POS, VOLCANO_POS, VOLCANO_RADIUS } from "@/lib/dinosaurs";

const SIZE = 164; // css px
/** World units from the map centre (you) to its edge. The world is big, so the map follows you. */
const EXTENT = 62;

const mapUp = (x: number, z: number) => (!useSea.getState().sailing && zoneAt(x, z).id === "park" ? -1 : 1);

/** Top-down map of the campus. Click a spot to walk there; M toggles it. */
/** The round thing south of the plaza in some halls. */
const YARDS: Record<string, { emoji: string; color: string }> = { pond: { emoji: "🪷", color: "#60a5fa" }, yard: { emoji: "🐕", color: "#dbe4e8" }, drawing: { emoji: "🐢", color: "#f4ead6" } };

export function Minimap({ children }: { children?: ReactNode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState(true);
  // phones start with the map folded so it does not cover the view
  useEffect(() => {
    if (window.matchMedia("(width < 40rem), ((height < 30rem) and (pointer: coarse))").matches) setOpen(false);
  }, []);
  const panel = useStore((s) => s.panel);
  const bodyColor = useStore((s) => s.bodyColor);
  const others = usePeers((s) => Object.keys(s.peers).length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
      if (e.code === "KeyM" && !useStore.getState().panel) setOpen((o) => !o);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open || panel) return;
    const cv = ref.current;
    if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = SIZE * dpr;
    cv.height = SIZE * dpr;
    const g = cv.getContext("2d")!;
    g.scale(dpr, dpr);
    const s = SIZE / 2 / EXTENT;
    let cx = 0,
      cz = 0;
    // up on the map is the way the camera looks: north, but south on the play island
    let up = 1;
    const X = (x: number) => SIZE / 2 + (x - cx) * s * up;
    const Z = (z: number) => SIZE / 2 + (z - cz) * s * up;

    let raf = 0;
    const draw = () => {
      cx = myPos.x;
      cz = myPos.z;
      up = mapUp(cx, cz);
      g.clearRect(0, 0, SIZE, SIZE);
      g.fillStyle = "#8fc0cc";
      g.fillRect(0, 0, SIZE, SIZE);
      // the island we are on, with its beach; the village and the play island are neighbours, so they come together
      const zone = zoneAt(cx, cz);
      const [ox, oz] = zone.pos;
      const home = zone.id === "village" || zone.id === "park";
      for (const land of home ? [zoneOf("village"), zoneOf("park")] : [zone])
        for (const [inset, fill] of [
          [0, land.sand],
          [7, home ? "#a9c18d" : land.grass],
        ] as const) {
          g.fillStyle = fill;
          g.beginPath();
          for (let i = 0; i < 90; i++) {
            const a = (i / 90) * Math.PI * 2;
            const r = coastR(land, a) - inset;
            g.lineTo(X(land.pos[0] + Math.cos(a) * r), Z(land.pos[1] + Math.sin(a) * r));
          }
          g.fill();
        }
      // railways, runways and ring roads
      const line = (pts: Vec2[], color: string, width: number) => {
        g.strokeStyle = color;
        g.lineWidth = width * s;
        g.beginPath();
        for (const [x, z] of pts) g.lineTo(X(x), Z(z));
        g.stroke();
      };
      const ring = (r: number, from = 0, to = 360) => {
        g.strokeStyle = "#e9e3d6";
        g.lineWidth = 2.6 * s;
        g.beginPath();
        g.arc(X(home ? 0 : ox), Z(home ? 0 : oz), r * s, (from * Math.PI) / 180 + (up < 0 ? Math.PI : 0), (to * Math.PI) / 180 + (up < 0 ? Math.PI : 0));
        g.stroke();
      };
      for (const l of RAIL_LINES) line([l.from, l.to], "#6b7280", 2.4);
      const hubs = HUBS.filter((h) => h.zone === (home ? "village" : zone.id));
      for (const h of hubs) if (h.kind === "airport") line(runwayEnds(h), "#565d63", 8);
      if (zone.id === "village" || zone.id === "park") {
        ring(PROMENADE_R, PROMENADE_GAP[1], 360 + PROMENADE_GAP[0]);
        for (const lane of villageLanes(PENS.some((p) => YARDS[p.id]))) line(lane, "#e9e3d6", 2.4);
        line([[0, JETTY.from], [0, JETTY.to]], "#c79a6b", 3);
        drawPark(line);
        drawCampus();
      } else if (zone.id === "dino") {
        for (const lane of DINO_LANES) line(lane, "#e9e3d6", 2.4);
        g.fillStyle = "#2d8a86";
        g.beginPath();
        g.arc(X(LAGOON_POS[0]), Z(LAGOON_POS[1]), LAGOON_RADIUS * s, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#44403c";
        g.beginPath();
        g.arc(X(VOLCANO_POS[0]), Z(VOLCANO_POS[1]), VOLCANO_RADIUS * s, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#f97316";
        g.beginPath();
        g.arc(X(VOLCANO_POS[0]), Z(VOLCANO_POS[1]), 3.5 * s, 0, Math.PI * 2);
        g.fill();
      } else {
        for (const r of ringRoads(zone.id)) ring(r);
        for (const h of hubs) line([zone.pos, h.spot], "#e9e3d6", 2.4);
      }
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = "14px sans-serif";
      g.fillStyle = "#0f172a";
      for (const h of hubs) g.fillText(h.kind === "station" ? "🚆" : "✈️", X(h.building[0]), Z(h.building[1]));
      if (zone.id === "dino") {
        g.font = "12px sans-serif";
        g.fillText("⛺", X(DINO_CAMP_POS[0]), Z(DINO_CAMP_POS[1]));
        g.fillText("🦴", X(FOSSIL_ENTRY[0]), Z(FOSSIL_ENTRY[1]));
        g.fillText("🥚", X(NEST_POS[0]), Z(NEST_POS[1]));
        g.fillText("♨️", X(GEYSERS[0][0]), Z(GEYSERS[0][1]));
        for (const d of DINOSAURS) g.fillText(d.emoji, X(d.home[0]), Z(d.home[1]));
      }
      // landmarks
      g.font = "11px sans-serif";
      for (const l of LANDMARKS) {
        if (Math.abs(l.pos[0] - cx) > EXTENT + 4 || Math.abs(l.pos[1] - cz) > EXTENT + 4) continue;
        g.fillText(l.emoji, X(l.pos[0]), Z(l.pos[1]));
      }
      // today's treasures still to find
      const got = treasureGotToday(useAdventure.getState());
      treasureSpots().forEach(([tx, tz], i) => {
        if (!got.includes(i)) dot(tx, tz, 3.5, "#facc15", "#92400e");
      });
      // today's festival pieces, while a festival is on
      const festival = festivalOn(today());
      if (festival) {
        const picked = foundToday(useFestival.getState());
        g.font = "11px sans-serif";
        g.fillStyle = "#0f172a";
        festivalSpots(today()).forEach(([fx, fz], i) => {
          if (!picked.includes(i)) g.fillText(festival.emoji, X(fx), Z(fz));
        });
      }
      // bottles, whale spots, ocean debris, beach shells, your boat and beach sports
      const sea = useSea.getState();
      const d = today();
      const found = bottlesGotToday(sea);
      const spottedWhales = whalesGotToday(sea);
      const cleanedDebris = debrisGotToday(sea);
      const pickedShells = shellsGotToday(sea);
      g.font = "12px sans-serif";
      g.fillStyle = "#0f172a";
      bottlesOf(d).forEach(({ at: [bx, bz] }, i) => {
        if (!found.includes(i)) g.fillText("🍾", X(bx), Z(bz));
      });
      whalesOf(d).forEach(({ at: [wx, wz], species }, i) => {
        if (!spottedWhales.includes(i)) g.fillText(species.emoji, X(wx), Z(wz));
      });
      debrisOf(d).forEach(({ at: [dx, dz] }, i) => {
        if (!cleanedDebris.includes(i)) g.fillText("♻️", X(dx), Z(dz));
      });
      g.font = "10px sans-serif";
      shellsOf(d).forEach(({ at: [sx, sz] }, i) => {
        if (!pickedShells.includes(i)) g.fillText("🐚", X(sx), Z(sz));
      });
      g.font = "12px sans-serif";
      if (home && !useDrive.getState().driving) g.fillText("🚗", X(myCar.x), Z(myCar.z));
      if (!sea.sailing) {
        const b = sea.moored?.boat ?? BERTH;
        g.fillText("⛵", X(b.x), Z(b.z));
      }
      g.fillText("🏄", X(SURF_ENTRY[0]), Z(SURF_ENTRY[1]));
      g.fillText("🤿", X(SNORKEL_ENTRY[0]), Z(SNORKEL_ENTRY[1]));
      // no system has a submarine in its emoji, so draw one
      dot(SUB_BERTH[0], SUB_BERTH[1], 4, "#f2b71c", "#0f172a");
      g.fillText("🏊", X(SWIM_ENTRY[0]), Z(SWIM_ENTRY[1]));
      // review monsters
      for (const [mx, mz] of monsterSpots.values()) dot(mx, mz, 4, "#a855f7", "#ffffff");
      // roaming animals
      g.font = "11px sans-serif";
      g.fillStyle = "#0f172a";
      for (const a of animalSpots.values()) g.fillText(a.emoji, X(a.x), Z(a.z));
      // NPCs
      for (const n of npcPositions.values()) dot(n.x, n.z, 2.5, n.color, "#ffffff");
      // where the village story goes on; kept on the rim while it is further away
      const goal = storyTarget(useStory.getState());
      if (goal) {
        const rim = (v: number) => Math.max(9, Math.min(SIZE - 9, v));
        g.fillStyle = "#ffc53d";
        g.strokeStyle = "#0f172a";
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(rim(X(goal.at[0])), rim(Z(goal.at[1])), 7, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = "#0f172a";
        g.font = "bold 11px sans-serif";
        g.fillText("!", rim(X(goal.at[0])), rim(Z(goal.at[1])) + 0.5);
      }
      // other students
      for (const p of peerPositions.values()) dot(p.x, p.z, 4, "#6366f1", "#ffffff");
      // walk target
      if (moveTarget.current) {
        g.strokeStyle = "#facc15";
        g.lineWidth = 2;
        g.beginPath();
        g.arc(X(moveTarget.current[0]), Z(moveTarget.current[1]), 4, 0, Math.PI * 2);
        g.stroke();
      }
      // me: arrow pointing where I face
      const mx = X(myPos.x),
        mz = Z(myPos.z);
      const fx = Math.sin(myPos.h) * up,
        fz = Math.cos(myPos.h) * up;
      g.fillStyle = bodyColor;
      g.strokeStyle = "#0f172a";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(mx + fx * 8, mz + fz * 8);
      g.lineTo(mx - fx * 4 + fz * 5, mz - fz * 4 - fx * 5);
      g.lineTo(mx - fx * 4 - fz * 5, mz - fz * 4 + fx * 5);
      g.closePath();
      g.fill();
      g.stroke();
      raf = requestAnimationFrame(draw);
    };
    function drawPark(line: (pts: Vec2[], color: string, width: number) => void) {
      line([[0, BRIDGE.from], [0, BRIDGE.to]], "#c79a6b", 4);
      line([[0, BRIDGE.to], GOLF_ENTRY], "#e9e3d6", 2.6);
      g.lineCap = g.lineJoin = "round";
      for (const h of HOLES) line(h.line.map(([x, z]): Vec2 => [PARK[0] + x, PARK[1] + z]), "#7dab49", HALF_HOLE * 2);
      g.lineCap = "butt";
      g.lineJoin = "miter";
      g.fillStyle = "#6ca84f";
      g.fillRect(X(PITCH.pos[0] - PITCH.halfX), Z(PITCH.pos[1] - PITCH.halfZ), PITCH.halfX * 2 * s * up, PITCH.halfZ * 2 * s * up);
      g.fillStyle = "#4f7d3a";
      g.fillRect(X(MAZE[0] - 9.2), Z(MAZE[1] - 9.2), 18.4 * s * up, 18.4 * s * up);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "#0f172a";
      g.font = "bold 11px sans-serif";
      HOLES.forEach((h, i) => {
        const [x, z] = teeOf(h);
        g.fillText(String(i + 1), X(PARK[0] + x), Z(PARK[1] + z));
      });
      g.font = "12px sans-serif";
      g.fillText("⛳", X(CLUBHOUSE.pos[0]), Z(CLUBHOUSE.pos[1]));
      g.fillText("⚽", X(PITCH.pos[0]), Z(PITCH.pos[1]));
      g.fillText("🌿", X(MAZE[0]), Z(MAZE[1]));
      g.fillText("🤸", X(TRAMPOLINES[1][0]), Z(TRAMPOLINES[1][1]));
    }
    function drawCampus() {
      // paths
      g.strokeStyle = "#e9e3d6";
      g.lineWidth = 2.4 * s;
      for (const b of BUILDINGS) {
        const [dx, dz] = doorPoint(b);
        g.beginPath();
        g.moveTo(X(0), Z(0));
        g.lineTo(X(dx), Z(dz));
        g.stroke();
      }
      // plaza + fountain
      g.fillStyle = "#e9e3d6";
      g.beginPath();
      g.arc(X(0), Z(0), 8 * s, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#4b9fb0";
      g.beginPath();
      g.arc(X(0), Z(0), FOUNTAIN_RADIUS * s, 0, Math.PI * 2);
      g.fill();
      // fishing pond
      g.beginPath();
      g.arc(X(FISHING_POS[0]), Z(FISHING_POS[1]), FISHING_RADIUS * s, 0, Math.PI * 2);
      g.fill();
      // notice board, guestbook, study zone & campfire
      g.fillStyle = "#a16207";
      g.fillRect(X(NOTICE_BOARD[0]) - 2, Z(NOTICE_BOARD[1]) - 2, 4, 4);
      g.fillStyle = "#0f172a";
      g.fillRect(X(GUESTBOOK_POS[0]) - 2, Z(GUESTBOOK_POS[1]) - 2, 4, 4);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = "11px sans-serif";
      g.fillText("📖", X(STUDY_ZONE_POS[0]), Z(STUDY_ZONE_POS[1]));
      g.fillText("🔥", X(CAMPFIRE_POS[0]), Z(CAMPFIRE_POS[1]));
      g.fillText("🎣", X(FISHING_POS[0]), Z(FISHING_POS[1]));
      // the outer village
      for (const h of HOUSES) {
        g.fillStyle = h.roof;
        g.fillRect(X(h.pos[0]) - 3, Z(h.pos[1]) - 3, 6, 6);
      }
      g.fillStyle = "#0f172a";
      g.fillText("🏠", X(MY_HOUSE.pos[0]), Z(MY_HOUSE.pos[1]));
      g.fillText("🪀", X(RETRO_POS[0]), Z(RETRO_POS[1]));
      g.fillText("📖", X(BOOK_POS[0]), Z(BOOK_POS[1]));
      g.fillText("🍕", X(PIZZA_POS[0]), Z(PIZZA_POS[1]));
      g.fillText("🎵", X(BAND_POS[0]), Z(BAND_POS[1]));
      g.fillText("🧪", X(LAB_POS[0]), Z(LAB_POS[1]));
      g.fillText("🎪", X(FESTIVAL_POS[0]), Z(FESTIVAL_POS[1]));
      g.fillText("🪁", X(FUN_POS[0]), Z(FUN_POS[1]));
      g.fillText("🎡", X(FERRIS[0]), Z(FERRIS[1]));
      g.fillText("🎠", X(CAROUSEL[0]), Z(CAROUSEL[1]));
      g.fillText("🌷", X(WINDMILL[0]), Z(WINDMILL[1]));
      g.fillText("🧺", X(STALLS[2].pos[0]), Z(STALLS[2].pos[1]));
      g.fillText("🏖️", X(PARASOLS[1][0]), Z(PARASOLS[1][1]));
      // buildings
      for (const b of BUILDINGS) {
        const [w, , d] = b.size;
        g.fillStyle = b.roof;
        g.fillRect(X(b.pos[0] - w / 2), Z(b.pos[1] - d / 2), w * s * up, d * s * up);
        g.font = "14px sans-serif";
        g.fillText(b.emoji, X(b.pos[0]), Z(b.pos[1]));
      }
      // pens and pond
      for (const p of PENS) {
        g.fillStyle = YARDS[p.id]?.color ?? "#d9b26f";
        g.beginPath();
        g.arc(X(p.pos[0]), Z(p.pos[1]), p.r * s, 0, Math.PI * 2);
        g.fill();
        if (YARDS[p.id]) {
          g.font = "11px sans-serif";
          g.fillStyle = "#0f172a";
          g.fillText(YARDS[p.id].emoji, X(p.pos[0]), Z(p.pos[1]));
        }
        const a = ANIMALS.find((x) => x.id === p.id);
        if (a) {
          g.font = "10px sans-serif";
          g.fillText(a.emoji, X(p.pos[0]), Z(p.pos[1]));
        }
      }
    }
    function dot(x: number, z: number, r: number, fill: string, stroke: string) {
      g.fillStyle = fill;
      g.strokeStyle = stroke;
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(X(x), Z(z), r, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [open, panel, bodyColor]);

  if (panel) return null;

  return (
    <div className="fixed right-2 top-[4.25rem] z-20 flex flex-col items-end gap-1 sm:right-4 sm:top-20 short:right-2 short:top-[4.25rem]">
      {open ? (
        <div className="glass rounded-2xl p-2">
          <canvas
            ref={ref}
            style={{ width: SIZE, height: SIZE }}
            className="cursor-pointer rounded-xl"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const s = (SIZE / 2 / EXTENT) * mapUp(myPos.x, myPos.z);
              const x = myPos.x + (e.clientX - r.left - SIZE / 2) / s;
              const z = myPos.z + (e.clientY - r.top - SIZE / 2) / s;
              if (onLand(x, z) && !useSea.getState().sailing && !useDrive.getState().driving) moveTarget.current = [x, z];
            }}
            aria-label="미니맵: 누르면 그곳으로 이동"
          />
          <div className="mt-1 flex items-center justify-between px-1 text-xs text-slate-600">
            <span>
              <span className="inline-block h-2 w-2 rounded-full bg-indigo-500" /> 친구{others > 0 ? ` ${others}` : ""}
            </span>
            <button onClick={() => setOpen(false)} className="-my-1 px-1 py-2 font-semibold hover:text-ink pointer-coarse:min-h-11 pointer-coarse:px-3">
              접기 <kbd className="font-sans">M</kbd>
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="glass flex h-12 items-center gap-1.5 rounded-2xl px-3.5 text-sm font-semibold hover:bg-white"
          aria-label="지도 열기"
        >
          <MapIcon size={20} /> <span className="hidden sm:inline">지도</span>
        </button>
      )}
      {children}
    </div>
  );
}
