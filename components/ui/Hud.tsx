"use client";

import { useEffect } from "react";
import { usePhoto } from "@/components/scene/PhotoBooth";
import { HALLS } from "@/lib/halls";
import { useStore } from "@/lib/store";
import { useZone } from "@/lib/zone";
import { AiFriend } from "./AiFriend";
import { ArrivalGuide } from "./ArrivalGuide";
import { ChatBox } from "./ChatBox";
import { RetentionLayer } from "./DailyPanel";
import { EmoteBar } from "./EmoteBar";
import { FocusBanner, OxBanner, PerfBadge, PhotoCountdown, TripBanner } from "./HudBanners";
import { GardenWalkBanner } from "./GardenWalkBanner";
import { HudCard } from "./HudCard";
import { HomeButton, HudMenu } from "./HudMenu";
import { Joystick } from "./Joystick";
import { Minimap } from "./Minimap";
import { MonsterNotice } from "./MonsterStatus";
import { panelOf, preloadPanels, promptFor, renderPanel } from "./panels";
import { DriveBar } from "./DriveBar";
import { SeaBar } from "./SeaBar";
import { Soundscape } from "./Soundscape";
import { StoryNotice, StoryReturn } from "./StoryLine";
import { useBackButton } from "./useBackButton";

/** Everything drawn over the campus. To add a window, add a row to the table in panels.tsx. */
export function Hud() {
  const panel = useStore((s) => s.panel);
  const hall = HALLS[useStore((s) => s.hallId)];
  const setPanel = useStore((s) => s.setPanel);
  const entry = panelOf(panel);
  useBackButton();

  // Some places act at once instead of opening a window (sitting by the fire, boarding the boat).
  useEffect(() => {
    if (!entry?.act) return;
    setPanel(null);
    entry.act();
  }, [entry, setPanel]);

  // After the world is up, fetch key panels quietly so opening one is instant.
  useEffect(() => {
    const t = setTimeout(preloadPanels, 5000);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <Soundscape kind={hall.kind} />
      <HudCard />

      <TripBanner />
      <SeaBar />
      <DriveBar />
      <MonsterNotice />
      <StoryNotice />
      <StoryReturn />
      <ArrivalGuide />
      <FocusBanner />
      <GardenWalkBanner />
      <OxBanner />
      <PerfBadge />
      <Joystick />
      <PhotoCountdown />

      <HudMenu />

      {!panel && <EnterPrompt />}
      <EmoteBar />

      <ChatBox />
      <Minimap>
        <HomeButton className="glass !h-12 !rounded-2xl sm:hidden" />
      </Minimap>

      <Toast />

      {panel && renderPanel(panel, hall)}
      <AiFriend />
      <RetentionLayer />
    </>
  );
}

/** Bottom-centre: the button that opens the place you stand at (on phones between the chat and the stick). */
function EnterPrompt() {
  const nearby = useStore((s) => s.nearby);
  const setPanel = useStore((s) => s.setPanel);
  const aiming = usePhoto((s) => !!s.aim);
  useZone((s) => s.here); // the island's name is part of the words when you land
  if (!nearby || aiming) return null;
  return (
    <div className="fixed bottom-36 left-1/2 z-20 -translate-x-1/2 sm:bottom-24">
      <button
        onClick={() => setPanel(nearby)}
        data-enter={nearby}
        className="glass-dark rise flex min-h-14 max-w-[calc(100vw-1.5rem)] touch-manipulation items-center gap-3 whitespace-nowrap rounded-full py-2 pl-6 pr-2 text-base font-semibold hover:brightness-125 active:scale-95 sm:min-h-12 sm:pr-2.5"
      >
        <span className="truncate">{promptFor(nearby)}</span>
        <span className="flex h-10 min-w-8 shrink-0 items-center justify-center rounded-full bg-accent px-4 text-base font-bold sm:h-8 sm:px-2 sm:text-sm">
          <span className="hidden sm:pointer-fine:inline">E</span>
          <span className="sm:pointer-fine:hidden">열기</span>
        </span>
      </button>
    </div>
  );
}

function Toast() {
  const toast = useStore((s) => s.toast);
  if (!toast) return null;
  return (
    <div className="glass-dark rise pointer-events-none fixed inset-x-4 top-[4.5rem] short:top-2 z-50 mx-auto w-fit max-w-md rounded-2xl px-5 py-2.5 text-center text-sm font-semibold">
      {toast}
    </div>
  );
}
