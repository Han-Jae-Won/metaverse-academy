"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Heart, Star, Volume2 } from "lucide-react";
import { H, W } from "@/components/retro/pixels";
import { drawRetro } from "@/components/retro/scenes";
import { blip } from "@/lib/ambient";
import { PAID_ROUNDS, RETRO_GAMES, retroInfo, roundsToday, starTotal, useRetro, type RetroResult } from "@/lib/retro";
import { BISEOK_STAGES, CHANT, GONGGI_LEVELS, JEGI_GOAL, RETRO_RULES, starsFor, type RetroEvent, type RetroGame, type RetroId } from "@/lib/retroGames";
import { speakEn } from "@/lib/speech";
import { Button, Modal } from "./Modal";
import { English, ListenBar } from "./Listen";

/** The retro corner: pick a game, then play it with one button. */
export function RetroPanel() {
  const [id, setId] = useState<RetroId | null>(null);
  const best = useRetro((s) => s.best);
  const rounds = useRetro(roundsToday);
  if (id)
    return (
      <Modal title={retroInfo(id).name}>
        <Play key={id} id={id} onExit={() => setId(null)} />
      </Modal>
    );
  return (
    <Modal title="추억의 놀이마당" wide>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-slate-600">
        <p className="break-keep">옛날 골목에서 하던 놀이예요. 버튼 하나로 할 수 있어요.</p>
        <p className="text-sm font-semibold">
          별 {starTotal(best)}/{RETRO_GAMES.length * 3} · {rounds < PAID_ROUNDS ? `오늘 코인 받는 놀이 ${PAID_ROUNDS - rounds}번 남음` : "오늘 코인은 다 받았어요"}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {RETRO_GAMES.map((g) => (
          <button key={g.id} onClick={() => setId(g.id)} className="group flex items-center gap-3 rounded-2xl bg-slate-100 p-2 text-left transition hover:bg-slate-200 sm:block sm:p-2.5">
            <Thumb id={g.id} />
            <span className="block min-w-0 sm:px-1 sm:pb-1 sm:pt-2.5">
              <span className="block break-keep text-[17px] font-bold leading-snug text-ink">{g.name}</span>
              <span className="mt-0.5 block break-keep text-sm text-slate-600">{g.line}</span>
              <Stars n={starsFor(best[g.id] ?? 0)} className="mt-1.5" />
            </span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

function Stars({ n, size = 16, className = "" }: { n: number; size?: number; className?: string }) {
  return (
    <span className={`flex gap-0.5 ${className}`} role="img" aria-label={`별 ${n}개`}>
      {[1, 2, 3].map((i) => (
        <Star key={i} size={size} className={i <= n ? "fill-amber-400 text-amber-500" : "text-slate-400"} strokeWidth={1.75} />
      ))}
    </span>
  );
}

/** A lively moment of each game for its card. */
function sample(id: RetroId): RetroGame {
  const g = RETRO_RULES[id](() => 0.5);
  if (g.id === "biseok") Object.assign(g, { mode: "fly", t: 0.3, mark: g.target });
  if (g.id === "jegi") Object.assign(g, { mode: "air", t: 0.6, kicks: 3 });
  if (g.id === "ttakji") Object.assign(g, { mode: "flip", t: 0.17, flipped: 2, gap: -0.6, aim: -0.6, power: 0.95 });
  if (g.id === "gonggi") Object.assign(g, { mode: "up", t: 0.7, picked: 0 });
  if (g.id === "mugunghwa") {
    g.friends.forEach((f, i) => (f.at = 0.3 + i * 0.16));
    Object.assign(g, { mode: "look", at: 0.55, t: 0.2 });
  }
  return g;
}
function Thumb({ id }: { id: RetroId }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (c) drawRetro(c, sample(id), 0.4);
  }, [id]);
  return <canvas ref={ref} width={W} height={H} aria-hidden className="w-28 shrink-0 rounded-xl [image-rendering:pixelated] sm:w-full" />;
}

const SOUND: Record<RetroEvent, () => void> = {
  press: () => blip(330, 0.07, { to: 520 }),
  step: () => blip(240, 0.05),
  good: () => {
    blip(523, 0.08);
    blip(784, 0.12, { when: 0.08 });
  },
  perfect: () => {
    blip(784, 0.06);
    blip(1047, 0.14, { when: 0.06 });
  },
  bad: () => blip(220, 0.28, { to: 90 }),
  clear: () => [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.14, { when: i * 0.1 })),
  syllable: () => blip(440, 0.06, { type: "triangle", gain: 0.09 }),
  turn: () => blip(988, 0.16, { to: 740 }),
};

/** What the screen says right now. */
type Say = { title: string; text: string; button: string; status: string; lives: number; hot?: boolean; chant?: string };
function say(g: RetroGame): Say {
  const base = { lives: g.lives, status: "" };
  if (g.id === "biseok") {
    const status = `${g.stage + 1}단계 ${BISEOK_STAGES[g.stage]}`;
    if (g.mode === "walk") return { ...base, status, title: g.shake > 0.6 ? "흔들려요, 잠깐!" : "톡톡 눌러 걸어요", text: "초록 막대가 가라앉으면 다시 한 걸음.", button: "한 걸음", hot: g.shake > 0.6 };
    if (g.mode === "aim") return { ...base, status, title: "비석을 겨눠요", text: "노란 표시가 비석에 왔을 때 눌러요.", button: g.stage === 0 ? "던지기" : "떨어뜨리기" };
    if (g.mode === "hit") return { ...base, status, title: "쓰러뜨렸어요!", text: g.stage < 5 ? `다음은 ${BISEOK_STAGES[g.stage + 1]}` : "여섯 단계를 모두 깼어요.", button: "잘했어요" };
    if (g.mode === "fly") return { ...base, status, title: "휙!", text: "맞아라, 맞아라.", button: "휙!" };
    return { ...base, status, title: g.mode === "fell" ? "돌을 떨어뜨렸어요" : "빗나갔어요", text: g.lives ? "같은 단계를 다시 해 봐요." : "다음엔 꼭 맞혀요.", button: "아이코" };
  }
  if (g.id === "jegi") {
    const status = `${g.kicks} / ${JEGI_GOAL}번`;
    if (g.mode === "ready") return { ...base, status, title: g.kicks ? "이어서 차요" : "제기를 띄워요", text: "눌러서 시작해요.", button: "차기" };
    if (g.mode === "dropped") return { ...base, status, title: "떨어졌어요", text: g.lives ? "한 번 더 기회가 있어요." : `모두 ${g.kicks}번 찼어요.`, button: "아이코" };
    if (g.whiff && g.foot < 0.5) return { ...base, status, title: "헛발질!", text: "조금 더 기다렸다가 차요.", button: "차기", hot: true };
    return { ...base, status, title: g.kicks ? (g.perfect ? "딱 맞았어요!" : "좋아요!") : "내려오면 차요", text: "동그라미가 발에 모일 때 눌러요.", button: "차기" };
  }
  if (g.id === "ttakji") {
    const status = `${g.flipped} / 5장 · 남은 딱지 ${g.throwsLeft}번`;
    if (g.mode === "aim") return { ...base, status, title: "들뜬 쪽을 겨눠요", text: "노란 줄이 있는 곳에서 눌러요.", button: "여기!" };
    if (g.mode === "power") return { ...base, status, title: "힘껏!", text: "힘이 꼭대기까지 찼을 때 눌러요.", button: "내리치기", hot: g.power > 0.83 };
    if (g.mode === "fly") return { ...base, status, title: "에잇!", text: "넘어가라, 넘어가라.", button: "딱!" };
    if (g.mode === "flip") return { ...base, status, title: "넘어갔어요!", text: "이 딱지는 이제 내 거예요.", button: "좋았어" };
    const why = Math.abs(g.aim - g.gap) > 0.25 ? "들뜬 쪽을 더 정확히 겨눠요." : g.power < 0.8 ? "힘을 더 모아서 쳐요." : "조금 헐거워졌어요. 한 번 더!";
    return { ...base, status, title: "들썩!", text: why, button: "아깝다" };
  }
  if (g.id === "gonggi") {
    const status = g.level < 4 ? `${g.level + 1}단 · ${g.turn + 1}/${GONGGI_LEVELS[g.level].length}` : "꺾기";
    if (g.level === 4) {
      if (g.mode === "ready") return { ...base, status, title: "마지막 꺾기예요", text: "다섯 알을 띄워 손등으로 받아요.", button: "띄우기" };
      if (g.mode === "rest") return { ...base, status, title: `손등에 ${g.five}알!`, text: "다시 띄워서 손으로 낚아채요.", button: "띄우기" };
      if (g.mode === "end") return { ...base, status, title: g.five ? `${g.five}살 먹었어요!` : "모두 놓쳤어요", text: g.five === 5 ? "다섯 알을 모두 잡았어요." : "손에 딱 닿을 때 누르면 더 많이 잡혀요.", button: "끝" };
      return { ...base, status, title: "기다려요", text: "손에 닿는 순간 눌러요.", button: "받기" };
    }
    const need = GONGGI_LEVELS[g.level][g.turn];
    if (g.mode === "ready") return { ...base, status, title: `${need}알을 주워요`, text: "공기 하나를 던져 올려요.", button: "던지기" };
    if (g.mode === "up")
      return g.picked < need
        ? { ...base, status, title: "얼른 주워요", text: `${need - g.picked}번 더 눌러요.`, button: `줍기 ${g.picked}/${need}` }
        : { ...base, status, title: "이제 받아요", text: "공기가 손에 닿을 때 눌러요.", button: "받기", hot: true };
    if (g.mode === "caught") return { ...base, status, title: "잡았어요!", text: "공기놀이 솜씨가 좋아요.", button: "좋았어" };
    return { ...base, status, title: "놓쳤어요", text: { early: "조금 더 기다렸다가 받아요.", late: "손에 닿을 때 바로 눌러요.", few: `${need}알을 다 줍고 받아야 해요.` }[g.why], button: "아이코" };
  }
  const status = `남은 시간 ${Math.max(0, Math.ceil(g.timeLeft))}초`;
  const chant = CHANT.slice(0, g.said).join("");
  if (g.mode === "won") return { ...base, status, chant: "잡았다!", title: "술래를 건드렸어요!", text: "들키지 않고 도착했어요.", button: "만세" };
  if (g.mode === "caught") return { ...base, status, chant: "움직였다!", title: "들켰어요", text: g.lives ? "조금 뒤로 돌아가요." : "술래 눈이 정말 빨라요.", button: "아이코" };
  if (g.mode === "look") return { ...base, status, chant: "돌아봤다!", title: "멈춰요!", text: "술래가 다시 돌아설 때까지 가만히.", button: "손 떼기", hot: true };
  return { ...base, status, chant, title: "지금 걸어요", text: "누르고 있으면 걷고, 떼면 멈춰요.", button: "꾹 눌러 걷기" };
}

function Play({ id, onExit }: { id: RetroId; onExit: () => void }) {
  const info = retroInfo(id);
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<RetroGame | null>(null);
  const pressed = useRef(false);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<RetroResult | null>(null);
  const [view, setView] = useState<Say>(() => say(RETRO_RULES[id](() => 0.5)));

  useEffect(() => {
    const c = canvas.current?.getContext("2d");
    if (!c) return;
    // before the first round: a still picture behind the rules
    if (round === 0) return drawRetro(c, sample(id), 0.4);
    const g = (game.current = RETRO_RULES[id]());
    // test hook, like the one in Player.tsx
    if (new URLSearchParams(window.location.search).has("debug")) Object.assign(window, { __retro: g });
    let raf = 0;
    let before = performance.now();
    let shown = "";
    const tick = (now: number) => {
      // small steps, so a slow phone plays the same game
      let left = Math.min(0.1, Math.max(0, (now - before) / 1000));
      before = now;
      while (left > 0) {
        const dt = Math.min(left, 1 / 60);
        g.step(dt);
        left -= dt;
      }
      for (const e of g.events.splice(0)) SOUND[e]();
      drawRetro(c, g, now / 1000);
      const next = say(g);
      const key = JSON.stringify(next);
      if (key !== shown) {
        shown = key;
        setView(next);
      }
      if (g.done) {
        game.current = null;
        setResult(useRetro.getState().finish(id, g.score));
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      game.current = null;
    };
  }, [id, round]);

  const down = useCallback(() => {
    if (pressed.current) return;
    pressed.current = true;
    game.current?.press();
  }, []);
  const up = useCallback(() => {
    pressed.current = false;
    game.current?.release();
  }, []);
  useEffect(() => {
    const isKey = (e: KeyboardEvent) => e.code === "Space" || e.code === "Enter";
    const onDown = (e: KeyboardEvent) => {
      // outside a round, and on other buttons, keys work as usual
      const el = document.activeElement;
      if (!isKey(e) || !game.current || (el instanceof HTMLButtonElement && !el.dataset.retro)) return;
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

  const start = () => {
    setResult(null);
    setRound((n) => n + 1);
  };
  const playing = round > 0 && !result;

  return (
    <div>
      <div className="mb-2 flex min-h-8 items-center justify-between text-sm font-semibold text-slate-600">
        <button onClick={onExit} className="-ml-2 flex min-h-11 items-center gap-1 rounded-lg px-2 hover:bg-slate-100">
          <ArrowLeft size={18} /> 놀이 목록
        </button>
        {playing && (
          <span className="flex items-center gap-3 tabular-nums">
            {view.status}
            {id !== "ttakji" && (
              <span className="flex gap-0.5" role="img" aria-label={`기회 ${view.lives}번 남음`}>
                {Array.from({ length: id === "jegi" ? 2 : 3 }, (_, i) => (
                  <Heart key={i} size={17} className={i < view.lives ? "fill-rose-500 text-rose-600" : "text-slate-300"} />
                ))}
              </span>
            )}
          </span>
        )}
      </div>

      <div className="short:flex short:items-start short:gap-4">
      <div className="relative mx-auto max-w-[calc(46dvh*200/140)] overflow-hidden rounded-2xl bg-ink short:mx-0 short:w-[55%] short:max-w-[calc(64dvh*200/140)] short:shrink-0">
        <canvas
          ref={canvas}
          width={W}
          height={H}
          onPointerDown={playing ? down : undefined}
          onContextMenu={(e) => e.preventDefault()}
          role="img"
          aria-label={`${info.name} 놀이 화면`}
          className="block w-full touch-none select-none [image-rendering:pixelated]"
        />
        {playing && view.chant !== undefined && (
          <div className={`pointer-events-none absolute left-3 top-3 min-h-9 rounded-xl px-3 py-1.5 text-base font-bold sm:text-lg ${view.chant ? (view.hot ? "bg-rose-600 text-white" : "bg-white text-ink") : ""}`}>{view.chant}</div>
        )}
      </div>

      <div className="min-w-0 flex-1">
      {round === 0 ? (
        <div className="mt-4 short:mt-0">
          <ol className="space-y-1.5 break-keep text-slate-700">
            {info.how.map((h, i) => (
              <li key={h} className="flex gap-2.5">
                <span className="font-bold text-accent">{i + 1}</span>
                {h}
              </li>
            ))}
          </ol>
          <Button onClick={start} className="mt-4 min-h-14 w-full text-lg">
            시작하기
          </Button>
          <p className="mt-3 break-keep text-sm text-slate-500">{info.about}</p>
        </div>
      ) : result ? (
        <Result id={id} result={result} onRetry={start} onExit={onExit} />
      ) : (
        <div className="mt-3 short:mt-0">
          <div className="min-h-12 break-keep" aria-live="polite">
            <div className={`text-lg font-bold ${view.hot ? "text-rose-600" : "text-ink"}`}>{view.title}</div>
            <div className="text-sm text-slate-600">{view.text}</div>
          </div>
          <button
            data-retro="1"
            onPointerDown={down}
            onContextMenu={(e) => e.preventDefault()}
            className={`mt-3 flex min-h-16 w-full touch-none select-none items-center justify-center gap-2 rounded-2xl text-lg font-bold text-white transition active:scale-[0.98] ${view.hot ? "bg-rose-600" : "bg-accent"}`}
          >
            {view.button}
            <kbd className="hidden rounded-md bg-black/15 px-2 py-0.5 text-xs font-semibold sm:inline">Space</kbd>
          </button>
        </div>
      )}
      </div>
      </div>
    </div>
  );
}

function Result({ id, result, onRetry, onExit }: { id: RetroId; result: RetroResult; onRetry: () => void; onExit: () => void }) {
  const info = retroInfo(id);
  const best = useRetro((s) => s.best[id] ?? 0);
  // a press meant for the game must not start the next round
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 700);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="rise mt-4 short:mt-0">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-3xl font-bold tabular-nums text-ink">{result.score}점</div>
          <div className="text-sm text-slate-600">{result.record ? "내 최고 기록이에요!" : `최고 ${best}점`}</div>
        </div>
        <div className="text-right">
          <Stars n={result.stars} size={32} className="justify-end" />
          <div className="mt-1 text-sm font-semibold text-amber-800">
            {result.coins > 0 ? `코인 +${result.coins}${result.mastered ? " (첫 별 3개 보너스)" : ""}` : result.stars ? "오늘 코인은 다 받았어요" : "25점부터 별과 코인을 받아요"}
          </div>
        </div>
      </div>
      <button onClick={() => speakEn(info.en)} className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-slate-100 px-3 py-2 text-left hover:bg-slate-200">
        <Volume2 size={20} className="shrink-0 text-accent" aria-label="발음 듣기" />
        <span className="text-sm">
          <b className="text-ink">
            <English>{info.en}</English>
          </b>
          <span className="block text-slate-500">{info.ko}</span>
        </span>
      </button>
      <ListenBar text={info.en} className="mt-2" />
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="ghost" onClick={onExit} className="min-h-14">
          다른 놀이
        </Button>
        <Button onClick={onRetry} disabled={!ready} className="min-h-14 text-lg">
          한 번 더
        </Button>
      </div>
    </div>
  );
}
