"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Drum, Lock, Music, Users, X } from "lucide-react";
import { SONG_COINS, heldInstrument, hitKey, newTurn, useBand } from "@/lib/band";
import { DRUM_NAMES, INSTRUMENTS, KEYS, KEY_COLORS, NOTE_NAMES, SONGS, bandOf, canPlay, keysOf, phraseAt, type Instrument } from "@/lib/bandNotes";
import { playNote, startBacking } from "@/lib/bandSound";
import { usePeers } from "@/lib/multiplayer";
import { shortBy } from "@/lib/purchase";
import { useStore } from "@/lib/store";

const LETTERS = ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK"];

/** The band stage: pick an instrument and press the keys. The stage stays in view, so this is a strip at the bottom. */
export function BandPanel() {
  const setPanel = useStore((s) => s.setPanel);
  const owned = useStore((s) => s.owned);
  const inst = heldInstrument({ inst: useBand((s) => s.inst) }, owned);
  const backing = useBand((s) => s.backing);
  const friends = useBand((s) => s.friends);
  const song = useBand((s) => SONGS.find((x) => x.id === s.song));
  const step = useBand((s) => s.step);
  const done = useBand((s) => s.songs);
  const peers = usePeers((s) => Object.values(s.peers).filter((p) => bandOf(p.status)).length);
  const [songsOpen, setSongsOpen] = useState(false);
  /** An instrument you do not have yet: listen first, then decide. */
  const [offer, setOffer] = useState<Instrument | null>(null);
  const [bought, setBought] = useState<string | null>(null);
  const coins = useStore((s) => s.coins);
  const missing = offer ? shortBy(coins, offer.price) : 0;

  useEffect(() => {
    newTurn();
    return () => useBand.getState().follow(null);
  }, []);
  useEffect(() => (backing && !song ? startBacking() : undefined), [backing, song]);

  const choose = (i: Instrument) => {
    setSongsOpen(false);
    setBought(null);
    if (!canPlay(i, owned)) {
      setOffer(i);
      [0, 2, 4, 7].forEach((k, n) => playNote(i.id, k, 1, n * 0.22));
      return;
    }
    setOffer(null);
    useBand.getState().pick(i);
    playNote(i.id, 0);
  };
  const buy = (i: Instrument) => {
    if (!useBand.getState().pick(i)) return;
    setOffer(null);
    setBought(i.name);
  };

  return (
    <div className="fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-2xl sm:bottom-5 short:bottom-1.5">
      <div className="glass rise rounded-3xl !bg-white/95 p-3 sm:p-4 short:p-2">
        <div className="flex items-center gap-1">
          <button onClick={() => setSongsOpen(!songsOpen)} aria-expanded={songsOpen} className={`hud-btn ${songsOpen || song ? "!bg-ink/10" : ""}`}>
            <Music /> 노래 따라 하기
          </button>
          <span className="flex-1" />
          {peers > 0 && (
            <button
              onClick={() => useBand.setState({ friends: !friends })}
              aria-pressed={friends}
              className={`hud-btn ${friends ? "!bg-ink/10" : "line-through opacity-60"}`}
              title="무대에 있는 친구 소리"
              aria-label={`친구 ${peers}명 소리 ${friends ? "끄기" : "켜기"}`}
            >
              <Users /> {peers}명
            </button>
          )}
          <button onClick={() => useBand.setState({ backing: !backing })} aria-pressed={backing} className={`hud-btn ${backing ? "!bg-ink/10" : "line-through opacity-60"}`} aria-label={`반주 ${backing ? "끄기" : "켜기"}`}>
            <Drum /> 반주
          </button>
          <button onClick={() => setPanel(null)} className="hud-btn" aria-label="연주 그만하기">
            <X />
          </button>
        </div>

        {songsOpen ? (
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 short:grid-cols-5">
            {SONGS.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  useBand.getState().follow(s.id);
                  setSongsOpen(false);
                  setOffer(null);
                }}
                className="min-h-14 rounded-2xl bg-slate-100 px-3 py-2 text-left hover:bg-slate-200"
              >
                <span className="block font-bold text-ink">{s.name}</span>
                <span className="block text-[13px] font-semibold text-slate-600">{done.includes(s.id) ? "완성했어요" : `코인 +${SONG_COINS}`}</span>
              </button>
            ))}
          </div>
        ) : (
          <>
            <div className={`mt-2 flex gap-1.5 overflow-x-auto pb-1 short:mt-1 ${song ? "short:hidden" : ""}`} role="group" aria-label="악기 고르기">
              {INSTRUMENTS.map((i) => {
                const mine = canPlay(i, owned);
                const on = offer ? offer.id === i.id : inst === i.id;
                return (
                  <button
                    key={i.id}
                    onClick={() => choose(i)}
                    aria-pressed={on}
                    className={`flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm font-semibold transition ${on ? "bg-ink text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                  >
                    <span className="text-lg">{i.emoji}</span> {i.name}
                    {!mine && <Lock size={13} aria-label="아직 없는 악기" />}
                  </button>
                );
              })}
            </div>
            {offer ? (
              <div className="mt-2 flex min-h-24 flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-2xl bg-slate-50 px-4 py-3 text-center short:min-h-16 short:py-1.5">
                <p className="break-keep font-semibold text-ink">
                  {offer.emoji} {offer.name}, 소리가 마음에 드나요?
                </p>
                <span className="flex gap-2">
                  <button onClick={() => choose(offer)} className="min-h-11 rounded-xl bg-slate-200 px-4 font-semibold text-slate-700 hover:bg-slate-300">
                    다시 듣기
                  </button>
                  <button disabled={missing > 0} onClick={() => buy(offer)} className="min-h-11 rounded-xl bg-accent px-4 font-bold text-white enabled:hover:brightness-110 disabled:bg-slate-200 disabled:text-slate-600">
                    🪙 {offer.price} 사기
                  </button>
                </span>
                <p role="status" className="w-full text-sm font-semibold text-slate-700">
                  {missing > 0 ? `코인이 ${missing}개 모자라서 아직 살 수 없어요. 내 코인은 ${coins}개예요.` : `내 코인 ${coins}개. 사고 나면 ${coins - offer.price}개 남아요.`}
                </p>
              </div>
            ) : (
              <>
                {bought && !song && (
                  <p role="status" className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-center text-sm font-semibold text-emerald-900">
                    {bought} 악기를 샀어요! 남은 코인은 {coins}개예요. 바로 눌러 보세요.
                  </p>
                )}
                {song && <SongLine song={song} step={step} />}
                <Keys names={inst === "drum" ? DRUM_NAMES : NOTE_NAMES} next={song ? keysOf(song)[step] : undefined} />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function SongLine({ song, step }: { song: (typeof SONGS)[number]; step: number }) {
  const follow = useBand((s) => s.follow);
  const keys = keysOf(song);
  const { index, from } = phraseAt(song, step);
  const over = step >= keys.length;
  return (
    <div className="mt-2 flex min-h-11 items-center gap-2 rounded-2xl bg-slate-50 py-1 pl-3 pr-1 short:mt-1" aria-live="polite">
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold text-slate-600">
          {over ? `${song.name}, 끝까지 연주했어요!` : `${song.name} ${index + 1}/${song.phrases.length}`}
        </div>
        {!over && (
          <div className="flex gap-1 text-[15px] font-bold max-sm:text-sm">
            {[...song.phrases[index]].map((c, i) => (
              <span key={i} className={from + i < step ? "text-slate-400" : from + i === step ? "text-ink underline decoration-2 underline-offset-4" : "text-slate-600"}>
                {NOTE_NAMES[Number(c) - 1]}
              </span>
            ))}
          </div>
        )}
      </div>
      {over && (
        <button onClick={() => follow(song.id)} className="min-h-11 shrink-0 rounded-xl bg-accent px-3 text-sm font-semibold text-white">
          한 번 더
        </button>
      )}
      <button onClick={() => follow(null)} className="min-h-11 shrink-0 rounded-xl px-3 text-sm font-semibold text-slate-600 hover:bg-slate-200">
        {over ? "마음대로 연주" : "그만"}
      </button>
    </div>
  );
}

/** Eight keys. Several fingers work at once, and sliding across plays each key you pass. */
function Keys({ names, next }: { names: string[]; next?: number }) {
  const row = useRef<HTMLDivElement>(null);
  const fingers = useRef(new Map<number, number>());

  const press = (key: number) => {
    hitKey(key);
    // restarts the little bounce even when the same key is hit again
    row.current?.children[key]?.animate([{ transform: "translateY(4px) scale(0.96)", filter: "brightness(1.25)" }, { transform: "none", filter: "none" }], { duration: 180 });
  };
  const keyAt = (e: PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-key]");
    return el ? Number(el.dataset.key) : -1;
  };
  const move = (e: PointerEvent, start: boolean) => {
    if (!start && !fingers.current.has(e.pointerId)) return;
    const key = keyAt(e);
    if (key === (start ? -1 : fingers.current.get(e.pointerId))) return;
    fingers.current.set(e.pointerId, key);
    if (key >= 0) press(key);
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const digit = /^(?:Digit|Numpad)([1-8])$/.exec(e.code);
      const key = digit ? Number(digit[1]) - 1 : LETTERS.indexOf(e.code);
      if (key >= 0) press(key);
    };
    const up = (e: globalThis.PointerEvent) => fingers.current.delete(e.pointerId);
    window.addEventListener("keydown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div
      ref={row}
      onPointerDown={(e) => move(e, true)}
      onPointerMove={(e) => move(e, false)}
      onContextMenu={(e) => e.preventDefault()}
      className="mt-2 grid touch-none select-none grid-cols-8 gap-1 sm:gap-1.5 short:mt-1"
    >
      {Array.from({ length: KEYS }, (_, i) => (
        <button
          key={i}
          data-key={i}
          // mouse and touch are handled above; this is for Enter and screen readers
          onClick={(e) => e.detail === 0 && press(i)}
          aria-label={i === 7 && names === NOTE_NAMES ? "높은 도" : names[i]}
          style={{ background: KEY_COLORS[i] }}
          className={`flex h-28 touch-none flex-col items-center justify-end rounded-xl pb-2 font-bold text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.45)] sm:h-32 short:h-[4.75rem] ${
            next === i ? "outline-4 -outline-offset-4 outline-white ring-4 ring-ink" : next !== undefined ? "opacity-55" : ""
          }`}
        >
          {next === i && <span className="mb-auto mt-2 h-3 w-3 animate-bounce rounded-full bg-white" aria-hidden />}
          {i === 7 && names === NOTE_NAMES && <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden />}
          <span className="whitespace-nowrap text-base max-sm:text-[15px]">{names[i]}</span>
          <kbd className="hidden text-xs font-semibold sm:pointer-fine:inline">{i + 1}</kbd>
        </button>
      ))}
    </div>
  );
}
