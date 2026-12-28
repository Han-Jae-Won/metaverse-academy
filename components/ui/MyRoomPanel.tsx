"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { ArrowLeft, Lightbulb, LightbulbOff, PackageOpen, Play, RotateCw, Share2, X } from "lucide-react";
import { blip, tap } from "@/lib/ambient";
import { ROOM_ITEMS, ROOM_TOTAL, SURFACES, arrange, encodeRoomData, fits, isMine, nearestFit, roomCollection, roomItem, writeSpot, type Placed, type RoomGroup, type RoomItem, type RoomShareData, type RoomSurface, type Spot } from "@/lib/room";
import { shortBy } from "@/lib/purchase";
import { ROOM_THEMES, THEME_GOAL, themeProgress } from "@/lib/roomThemes";
import { useStore } from "@/lib/store";
import { shareLink } from "@/lib/share";
import { BuyResult, pickEarnTarget } from "./BuyConfirm";
import { PICKED, PickedMark } from "./Picked";

const RoomScene = dynamic(() => import("@/components/scene/RoomScene"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-sm font-semibold text-slate-500">방 문을 여는 중...</div>,
});

type Tab = RoomGroup | "paper" | "floor" | "themes";
const TABS: { id: Tab; name: string }[] = [
  { id: "furniture", name: "가구" },
  { id: "fun", name: "놀 거리" },
  { id: "deco", name: "장식" },
  { id: "wall", name: "벽 장식" },
  { id: "desk", name: "책상 위" },
  { id: "paper", name: "벽지" },
  { id: "floor", name: "바닥" },
  { id: "themes", name: "주제" },
];
const isSurface = (x: RoomItem | RoomSurface): x is RoomSurface => "kind" in x;

/** Sounds of the things you can play with. */
const SOUNDS: Record<string, () => void> = {
  // "Twinkle, Twinkle, Little Star"
  piano: () => [262, 262, 392, 392, 440, 440, 392, 349, 349, 330, 330, 294, 294, 262].forEach((f, i) => tap(f, 0.22, 0.9 + i * 0.32 + (i > 6 ? 0.32 : 0))),
  guitar: () => [196, 247, 294, 392, 494, 587].forEach((f, i) => tap(f, 0.16, 0.8 + i * 0.06)),
  arcade: () => [330, 392, 523, 659, 784, 1047].forEach((f, i) => blip(f, 0.07, { when: 0.9 + i * 0.09 })),
};

/** "내 방": a full-screen room you furnish with coins. Things you don't own yet can be tried out first. */
export function MyRoomPanel() {
  const name = useStore((s) => s.name);
  const color = useStore((s) => s.bodyColor);
  const hat = useStore((s) => s.hat);
  const look = useStore((s) => s.look);
  const coins = useStore((s) => s.coins);
  const owned = useStore((s) => s.owned);
  const roomItems = useStore((s) => s.roomItems);
  const roomLayout = useStore((s) => s.roomLayout);
  const roomStyle = useStore((s) => s.roomStyle);
  const certificates = useStore((s) => s.certificates);
  const studyMinutes = useStore((s) => s.studyMinutes);
  const buy = useStore((s) => s.buy);
  const editRoom = useStore((s) => s.editRoom);
  const setPanel = useStore((s) => s.setPanel);
  const toast = useStore((s) => s.showToast);

  const [tab, setTab] = useState<Tab>("furniture");
  const [selected, setSelected] = useState<string | null>(null);
  /** Just paid for: said where the buy button was, until something else is picked. */
  const [bought, setBought] = useState<string | null>(null);
  const [using, setUsing] = useState<string | null>(null);
  /** Something not bought yet, standing in the room to see how it looks. */
  const [trial, setTrial] = useState<{ thing: RoomItem | RoomSurface; spot?: Spot } | null>(null);

  const mine = useMemo(() => arrange(roomItems, roomLayout), [roomItems, roomLayout]);
  const saved: RoomShareData = {
    n: name || "학생",
    c: color,
    h: hat,
    l: look,
    r: roomItems,
    k: Object.keys(certificates).length,
    s: studyMinutes,
    p: roomLayout,
    w: roomStyle.paper,
    f: roomStyle.floor,
    t: roomStyle.light,
  };
  // while trying something out, everything else keeps its exact place
  const shown: RoomShareData = !trial
    ? saved
    : isSurface(trial.thing)
      ? { ...saved, [trial.thing.kind === "paper" ? "w" : "f"]: trial.thing.value }
      : { ...saved, r: [...roomItems, trial.thing.value], p: layoutOf(mine.placed, roomLayout, trial.spot && { value: trial.thing.value, spot: trial.spot }) };
  const night = roomStyle.light === "night";

  const save = (placed: Placed[], values = roomItems) => editRoom({ roomItems: values, roomLayout: layoutOf(placed, roomLayout) });
  const clear = () => {
    setTrial(null);
    setSelected(null);
  };

  const chosen = selected && !trial ? mine.placed.find((p) => p.item.value === selected) : undefined;

  const putDown = (item: RoomItem, spot: Spot) => {
    save([...mine.placed.filter((p) => p.item.value !== item.value), { item, ...spot }], roomItems.includes(item.value) ? roomItems : [...roomItems, item.value]);
    tap(300, 0.2);
  };
  const putAway = (item: RoomItem) => {
    const layout = layoutOf(mine.placed, roomLayout);
    if (item.price === 0) layout[item.value] = "off";
    editRoom({ roomItems: roomItems.filter((v) => v !== item.value), roomLayout: layout });
    if (using === item.value) setUsing(null);
    setSelected(null);
  };
  const move = (value: string, spot: Spot) => {
    if (trial && !isSurface(trial.thing)) {
      setTrial({ thing: trial.thing, spot });
      return;
    }
    const p = mine.placed.find((q) => q.item.value === value);
    if (p) putDown(p.item, spot);
  };
  const turn = () => {
    const p = trial && !isSurface(trial.thing) && trial.spot ? { item: trial.thing, ...trial.spot } : chosen;
    if (!p || p.item.layer === "wall") return;
    const want = { x: p.x, z: p.z, r: (p.r + 1) % 4 };
    const others = mine.placed.filter((o) => o.item.value !== p.item.value);
    const spot = nearestFit(p.item, want, others);
    if (spot) move(p.item.value, spot);
  };
  const nudge = (dx: number, dz: number) => {
    const p = trial && !isSurface(trial.thing) && trial.spot ? { item: trial.thing, ...trial.spot } : chosen;
    if (!p) return;
    const spot = { x: p.x + dx, z: p.z + dz, r: p.r };
    if (fits(p.item, spot, mine.placed)) move(p.item.value, spot);
  };
  const play = (value: string) => {
    setSelected(null);
    setUsing(using === value ? null : value);
    if (using !== value) SOUNDS[value]?.();
  };

  const pick = (thing: RoomItem | RoomSurface) => {
    setBought(null);
    const have = isMine(owned, thing);
    if (isSurface(thing)) {
      setSelected(null);
      setTrial(have ? null : { thing });
      if (have) editRoom({ roomStyle: { ...roomStyle, [thing.kind]: thing.value } });
      return;
    }
    if (thing.layer === "desk") {
      setSelected(null);
      if (!mine.placed.some((p) => p.item.value === "desk")) return toast("책상 위에 두는 물건이에요. 먼저 책상을 놓아 주세요");
      if (!have) return setTrial({ thing });
      setTrial(null);
      if (roomItems.includes(thing.value)) return putAway(thing);
      editRoom({ roomItems: [...roomItems, thing.value] });
      return;
    }
    if (mine.placed.some((p) => p.item.value === thing.value)) {
      setTrial(null);
      setSelected(thing.value);
      return;
    }
    const spot = nearestFit(thing, { x: thing.at[0], z: thing.at[1], r: thing.at[2] }, mine.placed);
    if (!spot) return toast("놓을 자리가 없어요. 다른 것을 치우거나 옮겨 보세요");
    if (have) {
      setTrial(null);
      putDown(thing, spot);
    } else setTrial({ thing, spot });
    setSelected(thing.value);
  };

  const purchase = () => {
    if (!trial) return;
    const { thing, spot } = trial;
    if (!buy(thing.id, thing.price)) return;
    if (isSurface(thing)) editRoom({ roomStyle: { ...roomStyle, [thing.kind]: thing.value } });
    else if (spot) putDown(thing, spot);
    else editRoom({ roomItems: [...roomItems, thing.value] });
    clear();
    [523, 659, 784].forEach((f, i) => tap(f, 0.2, i * 0.09));
    setBought(thing.name);
  };

  const share = () =>
    void shareLink({
      title: `${saved.n}님의 방 · 메타버스 학원`,
      text: `🏠 ${saved.n}님의 방에 놀러 와! 코인을 모아 직접 꾸몄어요`,
      url: `${window.location.origin}/room?d=${encodeRoomData(saved)}`,
    });

  // arrows move the chosen thing, R turns it, Esc lets go of it before it closes the room
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keys.current = (e) => {
      if (!selected && !trial) return;
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (step) nudge(step[0], step[1]);
      else if (e.code === "KeyR" && !e.ctrlKey && !e.metaKey) turn();
      else if (e.key === "Escape") clear();
      else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
  });
  useEffect(() => {
    const on = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener("keydown", on, true);
    return () => window.removeEventListener("keydown", on, true);
  }, []);

  const list = tab === "themes" ? [] : tab === "paper" || tab === "floor" ? SURFACES.filter((s) => s.kind === tab) : ROOM_ITEMS.filter((i) => i.group === tab);
  const inUse = (x: RoomItem | RoomSurface) =>
    isSurface(x)
      ? (roomStyle[x.kind] ?? SURFACES.find((s) => s.kind === x.kind)!.value) === x.value
      : x.layer === "desk"
        ? mine.onDesk.includes(x.value)
        : mine.placed.some((p) => p.item.value === x.value);
  const short = trial ? shortBy(coins, trial.thing.price) : 0;
  const earn = short > 0 ? pickEarnTarget() : null;
  const turnable = trial ? !isSurface(trial.thing) && !!trial.spot && trial.thing.layer !== "wall" : !!chosen && chosen.item.layer !== "wall";

  return (
    <div role="dialog" aria-modal="true" aria-label="내 방" className="fixed inset-0 z-40 flex flex-col bg-[#efe7d8] sm:flex-row short:flex-row">
      <div className="relative min-h-0 min-w-0 flex-1">
        <RoomScene
          data={shown}
          using={using}
          editor={{
            selected: trial ? (isSurface(trial.thing) ? null : trial.thing.value) : selected,
            onSelect: (v) => {
              // a tap elsewhere keeps the thing on trial until it is bought or cancelled
              if (trial) return;
              setBought(null);
              setSelected(v);
            },
            onMove: move,
          }}
        />
        <div className="pointer-events-none absolute inset-x-2 top-2 flex items-center gap-2 sm:inset-x-4 sm:top-4 [&>*]:pointer-events-auto">
          <button onClick={() => setPanel(null)} className="glass flex h-12 items-center gap-2 rounded-2xl px-3.5 font-bold" aria-label="내 방에서 나가기">
            <ArrowLeft size={20} /> 내 방
          </button>
          <span className="flex-1 !pointer-events-none" />
          <button
            onClick={() => editRoom({ roomStyle: { ...roomStyle, light: night ? "day" : "night" } })}
            className="glass flex h-12 w-12 items-center justify-center rounded-2xl"
            aria-label={night ? "불 켜기" : "불 끄기"}
            title={night ? "불 켜기" : "불 끄기"}
          >
            {night ? <LightbulbOff size={20} /> : <Lightbulb size={20} />}
          </button>
          <button onClick={share} className="glass flex h-12 items-center gap-2 rounded-2xl px-3.5 text-sm font-semibold" aria-label="친구에게 방 보여 주기">
            <Share2 size={18} /> <span className="max-[389px]:hidden">자랑하기</span>
          </button>
        </div>

        <div className="pointer-events-none absolute inset-x-2 bottom-2 flex justify-center sm:bottom-4 [&>*]:pointer-events-auto">
          {trial ? (
            <Bar label={`${trial.thing.emoji} ${trial.thing.name}`} note={
                earn ? (
                  <>
                    코인이 {short}개 모자라요.{" "}
                    <button onClick={earn.go} className="min-h-11 px-1 font-bold text-accent underline underline-offset-4">
                      코인 모으러 가기
                    </button>
                  </>
                ) : (
                  `사고 나면 코인이 ${coins - trial.thing.price}개 남아요`
                )
              }
              hint={isSurface(trial.thing) || !trial.spot ? "미리 보는 중" : "끌어서 자리를 정해 보세요"}>
              {turnable && <Tool onClick={turn} label="돌리기" icon={<RotateCw size={18} />} />}
              <Tool onClick={clear} label="그만두기" icon={<X size={18} />} />
              <button onClick={purchase} disabled={short > 0} className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl bg-accent px-4 font-bold text-white disabled:bg-slate-200 disabled:text-slate-600">
                <Coin /> {trial.thing.price} 사기
              </button>
            </Bar>
          ) : bought ? (
            <div className="glass rise max-w-full rounded-2xl !bg-white/95 px-2 pb-2">
              <BuyResult ok>
                {bought} 샀어요! 남은 코인은 {coins}개예요.
              </BuyResult>
            </div>
          ) : chosen ? (
            <Bar label={`${chosen.item.emoji} ${chosen.item.name}`} hint="끌어서 옮겨요">
              {turnable && <Tool onClick={turn} label="돌리기" icon={<RotateCw size={18} />} />}
              <Tool onClick={() => putAway(chosen.item)} label="치우기" icon={<PackageOpen size={18} />} />
              {chosen.item.use && (
                <button onClick={() => play(chosen.item.value)} className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl bg-accent px-4 font-bold text-white">
                  <Play size={16} /> {using === chosen.item.value ? "그만하기" : chosen.item.use.label}
                </button>
              )}
            </Bar>
          ) : (
            <span className="glass !pointer-events-none rounded-full px-4 py-1.5 text-xs font-semibold text-slate-600">가구를 누르면 옮기고 가지고 놀 수 있어요</span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-col bg-white shadow-[0_-8px_30px_rgba(40,30,15,.12)] sm:w-80 short:w-72 lg:w-96">
        <div className="flex items-center justify-between px-4 pb-1 pt-3 sm:pt-5 short:pt-2">
          <span className="text-sm font-semibold text-slate-500">
            모은 것 {roomCollection(owned)}/{ROOM_TOTAL}
          </span>
          <span className="flex items-center gap-1.5 text-lg font-bold tabular-nums" aria-label={`코인 ${coins}개`}>
            <Coin /> {coins}
          </span>
        </div>
        <div className="flex shrink-0 gap-1.5 overflow-x-auto px-4 py-1.5 sm:flex-wrap short:flex-nowrap" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`min-h-10 shrink-0 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold ${tab === t.id ? "bg-ink text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              {t.name}
            </button>
          ))}
        </div>
        <div
          key={tab}
          className="flex gap-3 overflow-x-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:grid sm:min-h-0 sm:flex-1 sm:auto-rows-min sm:grid-cols-2 sm:overflow-y-auto sm:overflow-x-hidden short:grid short:min-h-0 short:flex-1 short:auto-rows-min short:grid-cols-2 short:overflow-y-auto short:overflow-x-hidden"
        >
          {tab === "themes" &&
            ROOM_THEMES.map((t) => {
              const p = themeProgress(t, {
                items: [...mine.placed.map((x) => x.item.value), ...mine.onDesk],
                paper: roomStyle.paper ?? "cream",
                floor: roomStyle.floor ?? "oak",
              });
              return (
                <div
                  key={t.id}
                  className={`w-40 shrink-0 rounded-2xl border-2 p-3 sm:w-auto short:w-auto ${
                    p.done ? "border-emerald-500 bg-emerald-50" : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-2xl">{t.emoji}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        p.done ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {p.done ? "완성!" : `${p.count}/${THEME_GOAL}`}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-ink">{t.name}</div>
                  <p className="mt-0.5 break-keep text-xs text-slate-500">{t.desc}</p>
                </div>
              );
            })}
          {list.map((x) => {
            const have = isMine(owned, x);
            const on = have && inUse(x);
            const now = trial ? trial.thing.id === x.id : !isSurface(x) && selected === x.value;
            return (
              <button
                key={x.id}
                data-room={x.id}
                onClick={() => pick(x)}
                aria-pressed={on}
                className={`relative w-28 shrink-0 rounded-2xl border-2 px-2 py-2.5 text-center sm:w-auto short:w-auto ${now ? PICKED : on ? "border-emerald-600 bg-emerald-50" : "border-slate-200 bg-white hover:border-slate-300"}`}
              >
                {now && <PickedMark />}
                <div className="text-3xl leading-none">{x.emoji}</div>
                <div className="mt-1.5 truncate text-[13px] font-semibold text-slate-800">{x.name}</div>
                <div className="mt-0.5 flex h-5 items-center justify-center gap-1 text-xs font-semibold">
                  {on ? (
                    <span className="text-emerald-700">{isSurface(x) ? "쓰는 중" : "놓았어요"}</span>
                  ) : have ? (
                    <span className="text-slate-500">{isSurface(x) ? "바꾸기" : "놓기"}</span>
                  ) : (
                    <span className={`flex items-center gap-1 text-[15px] font-bold tabular-nums ${coins >= x.price ? "text-ink" : "text-slate-600"}`}>
                      <Coin /> {x.price}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Writes down where everything stands, so nothing shifts by itself when something else arrives. */
function layoutOf(placed: Placed[], before: Record<string, string>, extra?: { value: string; spot: Spot }) {
  const out = { ...before, ...Object.fromEntries(placed.map((p) => [p.item.value, writeSpot(p)])) };
  if (extra && roomItem(extra.value)) out[extra.value] = writeSpot(extra.spot);
  return out;
}

const Coin = () => <span aria-hidden className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border-2 border-amber-300 bg-amber-500" />;

/** `note` stands right under the buttons. */
function Bar({ label, hint, note, children }: { label: string; hint: string; note?: ReactNode; children: ReactNode }) {
  return (
    <div className="glass rise flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-2xl !bg-white/95 p-2 pl-4">
      <div className="min-w-0">
        <div className="truncate text-sm font-bold">{label}</div>
        <div className="text-xs text-slate-500">{hint}</div>
      </div>
      <div className="flex gap-1.5">{children}</div>
      {note && (
        <div role="status" className="w-full pr-2 text-center text-sm font-semibold text-slate-700">
          {note}
        </div>
      )}
    </div>
  );
}

function Tool({ onClick, label, icon }: { onClick: () => void; label: string; icon: ReactNode }) {
  return (
    <button onClick={onClick} className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-100 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-200">
      {icon} <span className="short:sr-only">{label}</span>
    </button>
  );
}
