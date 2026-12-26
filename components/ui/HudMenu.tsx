"use client";

import { useEffect, useState } from "react";
import { CircleHelp, House, LayoutGrid, Moon, Plane, SlidersHorizontal, Sun, Sunrise, Sunset, X, type LucideIcon } from "lucide-react";
import { teleportRequest } from "@/components/scene/Player";
import { rideHome, useTrip } from "@/components/scene/Trip";
import { useGraphics } from "@/lib/graphics";
import { getOxSnapshot, useOxEvent } from "@/lib/oxEvent";
import { useSea } from "@/lib/seaPlay";
import { useSound, SOUND_LEVELS, type SoundLevel } from "@/lib/soundscape";
import { useStore } from "@/lib/store";
import { kstPhase, paletteFor, useTimeOfDay, type TimeMode, type TimePhase } from "@/lib/timeOfDay";
import { useViewSettings } from "@/lib/viewSettings";
import { spatial } from "@/lib/wasmSpatial";
import { useZone } from "@/lib/zone";
import { ControlsModal } from "./ControlsModal";
import { DailyButton } from "./DailyPanel";
import { ExploreRowsModal } from "./ExploreRows";

/** Top-right: daily, OX, explore cards, travel, controls guide, help and view settings. */
export function HudMenu() {
  const setPanel = useStore((s) => s.setPanel);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  return (
    <>
      <div className="glass fixed right-2 top-2 z-30 flex flex-nowrap items-center rounded-2xl p-1 sm:right-4 sm:top-4 short:right-2 short:top-2">
        <button onClick={() => setExploreOpen(true)} className="hud-btn" aria-label="둘러보기" title="둘러보기">
          <LayoutGrid />
          <span className="hidden lg:inline">둘러보기</span>
        </button>
        <DailyButton />
        <OxTriggerButton />
        <HomeButton className="max-sm:hidden" />
        <button onClick={() => setPanel("travel")} className="hud-btn" aria-label="명소 가기">
          <Plane />
          <span className="hidden lg:inline">세계 명소</span>
        </button>
        <button onClick={() => setControlsOpen(true)} className="hud-btn max-sm:hidden" aria-label="움직이는 법" title="움직이는 법">
          <span className="text-[13px] font-bold">움직이는 법</span>
        </button>
        <span className="mx-1 hidden h-5 w-px bg-ink/15 sm:block" />
        <button onClick={() => setPanel("plaza")} className="hud-btn max-sm:hidden" aria-label="도움말" title="도움말">
          <CircleHelp />
        </button>
        <SettingsButton onHelp={() => setPanel("plaza")} onControls={() => setControlsOpen(true)} />
      </div>
      {controlsOpen && <ControlsModal onClose={() => setControlsOpen(false)} />}
      {exploreOpen && <ExploreRowsModal onClose={() => setExploreOpen(false)} />}
    </>
  );
}

const PHASE_ICON: Record<TimePhase, LucideIcon> = { morning: Sunrise, day: Sun, sunset: Sunset, night: Moon };
const TIME_CHOICES: TimeMode[] = ["auto", "morning", "day", "sunset", "night"];

const segment = (on: boolean) =>
  `flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 font-semibold transition disabled:opacity-40 ${on ? "bg-white text-ink shadow-sm" : "text-slate-500 hover:text-ink"}`;

/** View and sound settings: time of day, sounds of the place, graphics quality, and the renderer details tucked under "고급". */
function SettingsButton({ onHelp, onControls }: { onHelp: () => void; onControls: () => void }) {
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
  const sound = useSound((s) => s.level);
  const setSound = useSound((s) => s.setLevel);
  const fontScale = useViewSettings((s) => s.fontScale);
  const setFontScale = useViewSettings((s) => s.setFontScale);
  const speechVolume = useViewSettings((s) => s.speechVolume);
  const setSpeechVolume = useViewSettings((s) => s.setSpeechVolume);
  const reduceMotion = useViewSettings((s) => s.reduceMotion);
  const setReduceMotion = useViewSettings((s) => s.setReduceMotion);
  const [open, setOpen] = useState(false);
  const high = quality === "high";

  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="hud-btn" aria-label="화면과 소리 설정" title="화면과 소리 설정" aria-expanded={open}>
        <SlidersHorizontal />
      </button>
      {open && (
        <div className="glass rise absolute right-0 top-14 w-[min(19rem,calc(100vw-1rem))] max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-2xl !bg-white/95 p-4 text-sm">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-base font-bold">화면과 소리 설정</span>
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

          <div className="mb-1.5 mt-4 text-[13px] font-semibold text-slate-600">글자 크기</div>
          <div className="grid grid-cols-2 gap-0.5 rounded-xl bg-slate-100 p-1">
            <button onClick={() => setFontScale("normal")} aria-pressed={fontScale === "normal"} className={segment(fontScale === "normal")}>
              보통
            </button>
            <button onClick={() => setFontScale("large")} aria-pressed={fontScale === "large"} className={segment(fontScale === "large")}>
              크게
            </button>
          </div>

          <div className="mb-1.5 mt-4 flex items-center justify-between text-[13px] font-semibold text-slate-600">
            <span>말소리 크기</span>
            <span className="tabular-nums text-slate-500">{Math.round(speechVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(speechVolume * 100)}
            onChange={(e) => setSpeechVolume(Number(e.target.value) / 100)}
            aria-label="말소리 크기"
            className="w-full accent-ink"
          />

          <div className="mb-1.5 mt-4 text-[13px] font-semibold text-slate-600">배경음 · 주변 소리</div>
          <div className="grid grid-cols-4 gap-0.5 rounded-xl bg-slate-100 p-1">
            {(Object.keys(SOUND_LEVELS) as SoundLevel[]).map((l) => (
              <button key={l} onClick={() => setSound(l)} aria-pressed={sound === l} data-sound={l} className={segment(sound === l)}>
                {SOUND_LEVELS[l].name}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-slate-500">있는 곳의 소리와 발소리예요. 영어를 듣거나 녹음할 때는 저절로 멈춰요.</p>

          <div className="mb-1.5 mt-4 text-[13px] font-semibold text-slate-600">움직임 줄이기</div>
          <div className="grid grid-cols-2 gap-0.5 rounded-xl bg-slate-100 p-1">
            <button onClick={() => setReduceMotion(false)} aria-pressed={!reduceMotion} className={segment(!reduceMotion)}>
              기본
            </button>
            <button onClick={() => setReduceMotion(true)} aria-pressed={reduceMotion} className={segment(reduceMotion)}>
              줄이기
            </button>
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
              onControls();
            }}
            className="mt-3 flex min-h-11 w-full items-center gap-2 rounded-xl px-2 font-semibold hover:bg-slate-100 sm:hidden"
          >
            움직이는 법
          </button>

          <button
            onClick={() => {
              setOpen(false);
              onHelp();
            }}
            className="mt-1 flex min-h-11 w-full items-center gap-2 rounded-xl px-2 font-semibold hover:bg-slate-100 sm:hidden"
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

/** Back to the village, shown while you are on another island. */
export function HomeButton({ className = "" }: { className?: string }) {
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
