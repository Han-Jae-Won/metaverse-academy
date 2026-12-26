"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, CircleHelp, Volume2, X } from "lucide-react";
import { FISH, RARITY, inZone, shouldHold, stepReel } from "@/lib/fish";
import { PAID_CATCHES, bookCount, coached as isCoached, fightFor, paidToday, practising, reel, useFishing, type FishingPhase, type Miss } from "@/lib/fishing";
import { speakEn } from "@/lib/speech";
import { useStore } from "@/lib/store";
import { FishArt } from "./FishArt";
import { English, ListenBar } from "./Listen";

/** How long you have to press after a bite. */
const BITE_MS = 1700;

const MISSED: Record<Miss, [string, string]> = {
  early: ["너무 빨랐어요", "연못에 빨간 느낌표가 뜰 때까지 기다려요."],
  late: ["미끼만 먹고 갔어요", "빨간 느낌표가 뜨면 바로 눌러요."],
  fight: ["앗, 놓쳤어요!", "물고기가 초록 칸 안에 있어야 노란 줄이 차요."],
};

const STEPS: { name: string; phases: FishingPhase[] }[] = [
  { name: "던지기", phases: ["ready", "missed"] },
  { name: "기다리기", phases: ["wait"] },
  { name: "낚아채기", phases: ["bite"] },
  { name: "감기", phases: ["reel"] },
];

/** The fishing game. The pond stays in view, so this is a strip at the bottom instead of a window. */
export function FishingPanel() {
  const phase = useFishing((s) => s.phase);
  const caught = useFishing((s) => s.caught);
  const paid = useFishing(paidToday);
  const setPanel = useStore((s) => s.setPanel);
  const practice = useFishing(practising);
  const coached = useFishing(isCoached);
  const holding = useRef(false);
  const button = useRef<HTMLButtonElement>(null);
  /** Pressed before the bite during the lesson: say so, and keep waiting. */
  const [hasty, setHasty] = useState(false);

  useEffect(() => {
    useFishing.getState().reset();
    return () => useFishing.getState().reset();
  }, []);

  useEffect(() => {
    holding.current = false;
    setHasty(false);
    if (phase === "bite") navigator.vibrate?.(120);
    if (phase !== "wait" && phase !== "bite") return;
    // in the lesson the fish waits for you
    if (phase === "bite" && practising(useFishing.getState())) return;
    const t = setTimeout(
      () => {
        const f = useFishing.getState();
        if (phase === "wait") f.bite();
        else f.lose("late");
      },
      phase === "wait" ? 1800 + Math.random() * 3600 : BITE_MS,
    );
    return () => clearTimeout(t);
  }, [phase]);

  const press = useCallback(() => {
    const f = useFishing.getState();
    if (f.phase === "wait") {
      if (practising(f)) setHasty(true);
      else f.lose("early");
    }
    else if (f.phase === "bite") {
      f.hook();
      // the press that hooks the fish also starts pulling, once the fight is on screen
      requestAnimationFrame(() => (holding.current = pressed.current));
    } else if (f.phase === "reel") holding.current = true;
    else f.cast();
  }, []);
  const pressed = useRef(false);
  const down = useCallback(() => {
    if (pressed.current) return;
    pressed.current = true;
    press();
  }, [press]);
  const up = useCallback(() => {
    pressed.current = false;
    holding.current = false;
  }, []);

  useEffect(() => {
    const isKey = (e: KeyboardEvent) => e.code === "Space" || e.code === "KeyE" || e.code === "Enter";
    const onDown = (e: KeyboardEvent) => {
      if (!isKey(e)) return;
      // Tabbed to another button: let that button have the key.
      const el = document.activeElement;
      if (el instanceof HTMLButtonElement && !el.dataset.fishing) return;
      e.preventDefault();
      if (!e.repeat) down();
    };
    const onUp = (e: KeyboardEvent) => isKey(e) && up();
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("blur", up);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("blur", up);
    };
  }, [down, up]);

  const label = { ready: "낚싯줄 던지기", wait: "기다리는 중", bite: "지금 눌러요!", reel: "꾹 누르기", caught: "한 번 더", missed: "다시 던지기" }[phase];

  return (
    <div className="fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md sm:bottom-5 short:bottom-2 short:left-auto short:right-2 short:mx-0 short:max-h-[calc(100dvh-1rem)] short:w-[21rem] short:overflow-y-auto short:rounded-3xl">
      <div className="glass rise rounded-3xl !bg-white/95 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-600">
            {practice ? "천천히 배워 봐요" : paid < PAID_CATCHES ? `오늘 코인 받는 낚시 ${PAID_CATCHES - paid}번 남음` : "오늘 코인은 다 받았어요. 도감은 계속 채워져요"}
          </span>
          <span className="-mr-1 flex shrink-0">
            <button onClick={() => setPanel("fishbook")} className="hud-btn" aria-label="물고기 도감">
              <BookOpen /> {bookCount(caught)}/{FISH.length}
            </button>
            <button onClick={() => useFishing.getState().relearn()} className="hud-btn" aria-label="낚시 방법 배우기" title="낚시 방법 배우기">
              <CircleHelp />
            </button>
            <button onClick={() => setPanel(null)} className="hud-btn" aria-label="낚시 그만하기">
              <X />
            </button>
          </span>
        </div>

        {phase !== "caught" && <Steps phase={phase} />}
        <div aria-live="polite">
          {phase === "reel" ? <Fight holding={holding} button={coached ? button : null} /> : phase === "caught" ? <Caught /> : <Hint hasty={hasty} />}
        </div>

        <button
          // a fresh button for each fight, so what the coach writes on it does not linger
          key={phase === "reel" ? "reel" : "tap"}
          ref={button}
          data-fishing="1"
          onPointerDown={down}
          onContextMenu={(e) => e.preventDefault()}
          className={`mt-3 flex min-h-14 w-full touch-none select-none items-center justify-center gap-2 rounded-2xl text-lg font-bold transition active:scale-[0.98] ${
            phase === "wait" ? "bg-slate-200 text-slate-600" : phase === "bite" ? "animate-pulse bg-rose-600 text-white" : "bg-accent text-white hover:brightness-110"
          }`}
        >
          <span>{label}</span>
          <kbd className="hidden rounded-md bg-black/15 px-2 py-0.5 text-xs font-semibold sm:inline">Space</kbd>
        </button>
      </div>
    </div>
  );
}

/** Where you are in the four steps. */
function Steps({ phase }: { phase: FishingPhase }) {
  const at = STEPS.findIndex((s) => s.phases.includes(phase));
  return (
    <ol className="mb-3 flex items-center gap-1.5 text-[13px] font-semibold" aria-label="낚시 순서">
      {STEPS.map((s, i) => (
        <Fragment key={s.name}>
          {i > 0 && <li aria-hidden className={`h-0.5 min-w-1.5 flex-1 rounded-full ${i <= at ? "bg-accent" : "bg-ink/15"}`} />}
          <li aria-current={i === at ? "step" : undefined} className={`flex items-center gap-1 whitespace-nowrap ${i === at ? "text-ink" : "text-slate-500"}`}>
            <span className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ${i <= at ? "bg-accent text-white" : "bg-ink/10"}`}>{i + 1}</span>
            {s.name}
          </li>
        </Fragment>
      ))}
    </ol>
  );
}

function Hint({ hasty }: { hasty: boolean }) {
  const phase = useFishing((s) => s.phase);
  const miss = useFishing((s) => s.miss);
  const practice = useFishing(practising);
  const [title, text] =
    phase === "wait"
      ? hasty
        ? ["아직이에요!", "연못에 빨간 느낌표가 뜨면 그때 눌러요."]
        : ["물고기를 기다려요", "지금은 누르지 마세요. 빨간 느낌표가 뜰 때까지 기다려요."]
      : phase === "bite"
        ? ["물었어요!", "아래 빨간 버튼을 눌러요."]
        : phase === "missed" && miss
          ? MISSED[miss]
          : practice
            ? ["먼저 낚싯줄을 던져요", "아래 버튼을 한 번 눌러 보세요. 하나씩 알려 드릴게요."]
            : ["낚시로 쉬어 가요", "시간대마다 다른 물고기가 살아요. 도감을 모두 채워 보세요."];
  return (
    <div className="min-h-12 break-keep">
      <div className={`text-lg font-bold ${phase === "bite" || hasty ? "text-rose-600" : "text-ink"}`}>{title}</div>
      <div className="text-sm text-slate-600">{text}</div>
    </div>
  );
}

/** The coach changes its mind at most this often, so there is time to follow. */
const COACH_MS = 220;

/** The bar: keep the fish inside your zone. Moves by styles, not by React, every frame. */
function Fight({ holding, button }: { holding: { current: boolean }; button: { current: HTMLButtonElement | null } | null }) {
  const zone = useRef<HTMLDivElement>(null);
  const fish = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const hooked = useFishing((s) => s.hooked);

  useEffect(() => {
    if (!hooked) return;
    let raf = 0;
    let before = performance.now();
    const fight = fightFor(useFishing.getState(), hooked);
    let told: boolean | null = null;
    let toldAt = 0;
    const tick = (now: number) => {
      const r = reel.current;
      // small steps, so a slow phone plays the same game
      let left = Math.min(0.1, (now - before) / 1000);
      before = now;
      while (left > 0) {
        const dt = Math.min(left, 1 / 60);
        stepReel(r, fight, holding.current, dt);
        left -= dt;
      }
      if (zone.current && fish.current && fill.current) {
        zone.current.style.left = `${(r.zone - r.width / 2) * 100}%`;
        zone.current.style.width = `${r.width * 100}%`;
        zone.current.style.backgroundColor = inZone(r) ? "#34a26f" : "#a9cdbb";
        fish.current.style.left = `${r.fish * 100}%`;
        fish.current.style.transform = `translate(-50%, -50%) scaleX(${r.fishV < 0 ? -1 : 1})`;
        fill.current.style.width = `${r.progress * 100}%`;
        fill.current.style.backgroundColor = r.progress < 0.2 ? "#e11d48" : "#f59e0b";
      }
      // coaching: the button itself says what to do next
      const b = button?.current;
      const hold = shouldHold(r);
      if (b && hold !== told && now - toldAt > COACH_MS) {
        told = hold;
        toldAt = now;
        b.dataset.coach = hold ? "hold" : "release";
        b.firstElementChild!.textContent = hold ? "꾹 누르고 있어요 →" : "← 손을 떼요";
      }
      if (r.progress >= 1) return useFishing.getState().land();
      if (r.progress <= 0) return useFishing.getState().lose("fight");
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hooked, holding, button]);

  return (
    <div>
      <div className="mb-2 text-sm font-semibold break-keep text-slate-700">초록 칸으로 물고기를 따라가요. 누르면 <b>오른쪽</b>, 떼면 <b>왼쪽</b></div>
      <div className="relative h-12 overflow-hidden rounded-2xl bg-[#d5e8ec]">
        <div ref={zone} className="absolute inset-y-1 rounded-xl" />
        <div ref={fish} className="absolute top-1/2 w-12">
          <svg viewBox="0 0 120 72" aria-hidden>
            <path d="M32 36 L8 16 Q15 36 8 56 Z M26 36 Q44 12 74 14 Q100 17 112 36 Q100 55 74 58 Q44 60 26 36 Z" fill="#16323a" />
            <circle cx="95" cy="31" r="4" fill="#fff" />
          </svg>
        </div>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-ink/10">
        <div ref={fill} className="h-full rounded-full" />
      </div>
      <div className="mt-1 text-xs font-medium text-slate-500">노란 줄이 끝까지 차면 잡아요</div>
    </div>
  );
}

function Caught() {
  const last = useFishing((s) => s.last);
  if (!last) return null;
  const { fish, cm, coins, isNew, record } = last;
  const r = RARITY[fish.rarity];
  return (
    <div className="rise">
      <div className="flex items-center gap-4">
        <FishArt fish={fish} className="w-28 shrink-0" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
            <span className={`rounded-full px-2 py-0.5 ${r.chip}`}>{r.name}</span>
            {isNew && <span className="rounded-full bg-rose-100 px-2 py-0.5 text-rose-700">처음 만남</span>}
            {record && <span className="rounded-full bg-violet-100 px-2 py-0.5 text-violet-800">내 최고 기록</span>}
          </div>
          <div className="mt-1 text-xl font-bold text-ink">
            {fish.name} <span className="text-base font-semibold text-slate-500 tabular-nums">{cm}cm</span>
          </div>
          <div className="text-sm font-semibold text-amber-800">{coins > 0 ? `코인 +${coins}` : "도감에 기록했어요"}</div>
        </div>
      </div>
      <p className="mt-2 text-sm break-keep text-slate-600">{fish.fact}</p>
      <button onClick={() => speakEn(`${fish.en}. ${fish.sentence.en}`)} className="mt-2 flex w-full items-center gap-3 rounded-2xl bg-slate-100 px-3 py-2 text-left hover:bg-slate-200">
        <Volume2 size={20} className="shrink-0 text-accent" aria-label="발음 듣기" />
        <span className="text-sm">
          <b className="text-ink">
            <English>{fish.sentence.en}</English>
          </b>
          <span className="block text-slate-500">{fish.sentence.ko}</span>
        </span>
      </button>
      <ListenBar text={`${fish.en}. ${fish.sentence.en}`} className="mt-2" />
    </div>
  );
}

