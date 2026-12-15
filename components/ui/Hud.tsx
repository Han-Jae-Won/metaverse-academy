"use client";

import { courseList, useContent } from "@/lib/content-client";
import { progressOf, useStore, type Emote } from "@/lib/store";
import { BUILDINGS } from "@/components/scene/layout";
import { CoursePanel } from "./CoursePanel";
import { HallPanel } from "./HallPanel";
import { GamesPanel } from "./GamesPanel";
import { ShopPanel } from "./ShopPanel";
import { PlazaPanel } from "./PlazaPanel";
import { ProgressBar } from "./Modal";
import { ChatBox } from "./ChatBox";
import { PortalPanel } from "./PortalPanel";
import { LandmarkPanel, TravelPanel } from "./TravelPanels";
import { LANDMARKS } from "@/lib/landmarks";
import { HALLS, hallCourseIds } from "@/lib/halls";
import { courseKind } from "@/lib/courses";
import { Minimap } from "./Minimap";
import { DailyButton, DailyPanel, LevelBadge, RetentionLayer } from "./DailyPanel";

const EMOTES: { id: Exclude<Emote, null>; icon: string; key: string }[] = [
  { id: "wave", icon: "👋", key: "1" },
  { id: "jump", icon: "🦘", key: "2" },
  { id: "spin", icon: "🌀", key: "3" },
  { id: "clap", icon: "👏", key: "4" },
];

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

  const nearBuilding = BUILDINGS.find((b) => b.id === nearby);
  const nearLandmark = nearby?.startsWith("landmark:") ? LANDMARKS.find((l) => `landmark:${l.id}` === nearby) : undefined;
  const nearbyLabel =
    nearby === "plaza" ? "📋 안내판" : nearBuilding ? `${nearBuilding.emoji} ${nearBuilding.label}` : nearLandmark ? `${nearLandmark.emoji} ${nearLandmark.name}` : "";

  return (
    <>
      {/* top-left: profile + progress */}
      <div className="pointer-events-none fixed left-3 top-3 z-20 w-56 rounded-2xl bg-white/85 p-3 shadow-lg backdrop-blur">
        <div className="mb-1 text-xs font-bold text-indigo-600">
          {HALLS[hallId].emoji} {HALLS[hallId].name}
        </div>
        <LevelBadge />
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-800">{name || "학생"}</span>
          <span className="font-extrabold text-amber-600">🪙 {coins}</span>
        </div>
        <div className="mt-2 space-y-2">
          {courseList(content).filter((c) => hallCourseIds(HALLS[hallId]).includes(c.id)).map((c) => {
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

      {/* top-right: travel + help */}
      <div className="fixed right-3 top-3 z-20 flex gap-2">
        <DailyButton />
        <button
          onClick={() => setPanel("travel")}
          className="rounded-full bg-amber-400/95 px-4 py-2 font-semibold text-amber-950 shadow-lg backdrop-blur hover:bg-amber-300"
        >
          ✈️ 명소 가기
        </button>
        <button
          onClick={() => setPanel("plaza")}
          className="rounded-full bg-white/85 px-4 py-2 font-semibold text-slate-700 shadow-lg backdrop-blur hover:bg-white"
        >
          ❓ 도움말
        </button>
      </div>

      {/* bottom-centre: enter prompt */}
      {nearby && !panel && (
        <div className="fixed bottom-24 left-1/2 z-20 -translate-x-1/2">
          <button
            onClick={() => setPanel(nearby)}
            className="animate-bounce rounded-2xl bg-slate-900/85 px-6 py-3 text-lg font-bold text-white shadow-xl hover:bg-slate-900"
          >
            {nearbyLabel} {nearby === "plaza" ? "읽기" : nearby === "portal" ? "이동하기" : nearLandmark ? "구경하기" : "들어가기"} <span className="ml-1 rounded bg-white/20 px-2 text-sm">E</span>
          </button>
        </div>
      )}

      {/* bottom: emotes */}
      {!panel && (
        <div className="fixed bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2 rounded-2xl bg-white/80 p-2 shadow-lg backdrop-blur">
          {EMOTES.map((e) => (
            <button
              key={e.id}
              onClick={() => playEmote(e.id)}
              className="relative h-12 w-12 rounded-xl bg-white text-2xl shadow hover:scale-110"
              aria-label={e.id}
            >
              {e.icon}
              <span className="absolute bottom-0.5 right-1 text-[10px] font-bold text-slate-400">{e.key}</span>
            </button>
          ))}
        </div>
      )}

      <ChatBox />
      <Minimap />

      {toast && (
        <div className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-full bg-slate-900/90 px-5 py-2 font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}

      {panel === "course" && <CoursePanel courseIds={hallCourseIds(HALLS[hallId])} />}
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
