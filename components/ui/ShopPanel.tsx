"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { FREE_COLORS, SHOP_ITEMS, SHOP_TABS, type ShopItem } from "@/lib/shop";
import { ROOM_ITEMS, ROOM_TOTAL, SURFACES, roomCollection } from "@/lib/room";
import { INSTRUMENTS, itemId as instItemId } from "@/lib/bandNotes";
import { festivalOf, periodKo } from "@/lib/festival";
import { onSale } from "@/lib/festivalNotes";
import { useStore } from "@/lib/store";
import { BuyConfirm, PriceButton } from "./BuyConfirm";
import { Button, Modal } from "./Modal";
import { PICKED, PickedMark } from "./Picked";

export function ShopPanel() {
  const coins = useStore((s) => s.coins);
  const owned = useStore((s) => s.owned);
  const hat = useStore((s) => s.hat);
  const color = useStore((s) => s.bodyColor);
  const look = useStore((s) => s.look);
  const buy = useStore((s) => s.buy);
  const setHat = useStore((s) => s.setHat);
  const setLook = useStore((s) => s.setLook);
  const setBodyColor = useStore((s) => s.setBodyColor);
  const setPanel = useStore((s) => s.setPanel);
  const showToast = useStore((s) => s.showToast);
  const [tab, setTab] = useState<(typeof SHOP_TABS)[number]["id"] | "dex">("hat");
  const [confirmItem, setConfirmItem] = useState<ShopItem | null>(null);

  const isOn = (item: ShopItem) => {
    switch (item.kind) {
      case "hat":
        return hat === item.hat;
      case "color":
        return color === item.color;
      case "emote":
        return owned.includes(item.id);
      default:
        return look[item.kind] === item.value;
    }
  };

  const wearOrApply = (item: ShopItem) => {
    switch (item.kind) {
      case "hat":
        setHat(hat === item.hat ? "none" : item.hat);
        break;
      case "color":
        setBodyColor(item.color);
        break;
      case "emote":
        break;
      default:
        setLook(item.kind, look[item.kind] === item.value ? "" : item.value);
    }
  };

  const act = (item: ShopItem) => {
    if (!owned.includes(item.id)) {
      if (!onSale(item)) {
        const f = festivalOf(item.festival!);
        showToast(item.gift ? `${f.emoji} ${f.name}(${periodKo(f)}) 도장을 모으면 받는 선물이에요` : `${f.emoji} ${f.name}(${periodKo(f)}) 때만 살 수 있어요`);
        return;
      }
      setConfirmItem(item);
      return;
    }
    wearOrApply(item);
  };

  const purchase = (item: ShopItem) => {
    if (!buy(item.id, item.price)) return false;
    wearOrApply(item);
    return true;
  };

  const items = tab === "dex" ? [] : SHOP_ITEMS.filter((i) => i.kind === tab && (onSale(i) || owned.includes(i.id)));
  const ownedCount = SHOP_ITEMS.filter((i) => owned.includes(i.id)).length;

  return (
    <Modal title="🛍️ 상점">
      {/* stays in sight while the prices scroll by */}
      <div className="sticky -top-3 z-10 -mx-1 mb-1 bg-white px-1 pb-2 pt-3 short:static">
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-100 px-4 py-2.5">
          <span className="text-[15px] font-semibold text-slate-700">내 코인</span>
          <span className="whitespace-nowrap text-xl font-bold tabular-nums text-ink">🪙 {coins.toLocaleString()}</span>
        </div>
      </div>
      <p className="mb-3 break-keep text-sm text-slate-600">
        강의, 게임, 보물찾기로 코인을 모아요. 모은 아이템 {ownedCount}/{SHOP_ITEMS.length}
      </p>
      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
        {SHOP_TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold pointer-coarse:min-h-11 ${
              tab === t.id ? "bg-ink text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {t.emoji} {t.name}
          </button>
        ))}
        <button
          onClick={() => setTab("dex")}
          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold pointer-coarse:min-h-11 ${
            tab === "dex" ? "bg-ink text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          📖 도감
        </button>
      </div>
      {tab === "color" && (
        <>
          <h3 className="mb-2 text-sm font-bold text-slate-600">무료 색상</h3>
          <div className="mb-4 flex gap-2">
            {FREE_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setBodyColor(c)}
                className={`flex h-11 w-11 items-center justify-center rounded-full border-4 text-ink shadow ${color === c ? "border-ink" : "border-white"}`}
                style={{ background: c }}
                aria-label="색상 선택"
                aria-pressed={color === c}
              >
                {color === c && <Check size={18} strokeWidth={4} aria-hidden />}
              </button>
            ))}
          </div>
        </>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item) => {
          const has = owned.includes(item.id);
          const on = has && isOn(item);
          const swatch = item.kind === "color" ? item.color : item.kind === "ride" ? item.value : null;
          return (
            <button
              key={item.id}
              onClick={() => act(item)}
              className={`relative flex flex-col rounded-2xl border-2 p-3 text-left transition ${on ? PICKED : "border-slate-200 bg-white hover:border-slate-400"}`}
            >
              {on && <PickedMark />}
              <div className="flex items-center gap-2">
                {swatch ? <span className="h-6 w-6 shrink-0 rounded-full shadow-inner" style={{ background: swatch }} /> : <span className="text-2xl">{item.emoji}</span>}
                <span className="font-semibold text-slate-800">{item.name}</span>
              </div>
              {item.festival && <div className="mt-1 text-xs font-semibold text-accent">{festivalOf(item.festival).name} 한정</div>}
              {"desc" in item && item.desc && <div className="mt-1 text-xs text-slate-500">{item.desc}</div>}
              <div className="mt-auto w-full pt-2.5 text-sm">
                {item.kind === "emote" && has ? (
                  <span className="font-semibold text-ink">보유 · 아래 버튼에서 사용</span>
                ) : on ? (
                  <span className="font-bold text-ink">착용 중 {item.kind !== "color" && "(누르면 벗기)"}</span>
                ) : has ? (
                  <span className="font-semibold text-slate-700">보유 · 누르면 착용</span>
                ) : (
                  <PriceButton price={item.price} coins={coins} />
                )}
              </div>
            </button>
          );
        })}
      </div>
      {tab === "dex" && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            모은 것과 아직 못 모은 것을 한눈에 봐요. 누르면 입어 보거나 내 방으로 바로 가요.
          </p>
          <div>
            <h3 className="mb-2 text-sm font-bold text-slate-700">
              상점 아이템 ({SHOP_ITEMS.filter((i) => owned.includes(i.id)).length}/{SHOP_ITEMS.length})
            </h3>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {SHOP_ITEMS.map((item) => {
                const has = owned.includes(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => act(item)}
                    className={`flex flex-col items-center rounded-2xl border-2 p-2.5 text-center transition ${
                      has ? "border-emerald-300 bg-emerald-50/70" : "border-slate-100 bg-slate-50"
                    }`}
                  >
                    <span className={`text-2xl ${has ? "" : "grayscale"}`}>{item.emoji}</span>
                    <span className="mt-1 line-clamp-1 text-xs font-semibold text-slate-800">{item.name}</span>
                    <span className="text-xs font-semibold text-slate-700">{has ? "보유" : item.gift ? "축제 선물" : onSale(item) ? `🪙 ${item.price}` : `${festivalOf(item.festival!).name} 때`}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-bold text-slate-700">
              내 방 가구·벽지·바닥 ({roomCollection(owned)}/{ROOM_TOTAL})
            </h3>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {[...ROOM_ITEMS, ...SURFACES].filter((x) => x.price > 0).map((item) => {
                const has = owned.includes(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => setPanel("myroom")}
                    className={`flex flex-col items-center rounded-2xl border-2 p-2.5 text-center transition ${
                      has ? "border-emerald-300 bg-emerald-50/70" : "border-slate-100 bg-slate-50"
                    }`}
                  >
                    <span className={`text-2xl ${has ? "" : "grayscale"}`}>{item.emoji}</span>
                    <span className="mt-1 line-clamp-1 text-xs font-semibold text-slate-800">{item.name}</span>
                    <span className="text-xs font-semibold text-slate-700">{has ? "보유" : `🪙 ${item.price}`}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-bold text-slate-700">
              합주 악기 ({INSTRUMENTS.filter((i) => i.price === 0 || owned.includes(instItemId(i.id))).length}/{INSTRUMENTS.length})
            </h3>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {INSTRUMENTS.map((inst) => {
                const has = inst.price === 0 || owned.includes(instItemId(inst.id));
                return (
                  <button
                    key={inst.id}
                    onClick={() => setPanel("band")}
                    className={`flex flex-col items-center rounded-2xl border-2 p-2.5 text-center transition ${
                      has ? "border-emerald-300 bg-emerald-50/70" : "border-slate-100 bg-slate-50"
                    }`}
                  >
                    <span className={`text-2xl ${has ? "" : "grayscale"}`}>{inst.emoji}</span>
                    <span className="mt-1 line-clamp-1 text-xs font-semibold text-slate-800">{inst.name}</span>
                    <span className="text-xs font-semibold text-slate-700">{inst.price === 0 ? "무료" : has ? "보유" : `🪙 ${inst.price}`}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {tab === "ride" && <p className="mt-3 text-xs text-slate-500">✈️ 비행기 꼬리와 엔진, 🚁 헬리콥터 몸통, 🎈 열기구 줄무늬, 🚆 기차, 🚗 자동차 색이 바뀌어요.</p>}
      {tab === "room" && (
        <div className="rounded-2xl bg-slate-50 p-5 text-center">
          <div className="text-4xl">🛋️</div>
          <p className="mt-2 break-keep font-semibold text-slate-800">가구, 벽지, 바닥은 내 방에서 먼저 놓아 보고 살 수 있어요</p>
          <p className="mb-4 mt-1 text-sm text-slate-500">
            모은 것 {roomCollection(owned)}/{ROOM_TOTAL}
          </p>
          <Button onClick={() => setPanel("myroom")}>내 방 꾸미러 가기</Button>
        </div>
      )}
      {confirmItem && (
        <BuyConfirm
          emoji={confirmItem.emoji}
          name={confirmItem.name}
          price={confirmItem.price}
          done={confirmItem.kind === "emote" ? "샀어요! 화면 아래 동작 버튼에서 쓸 수 있어요." : "샀어요! 바로 꾸며 두었어요."}
          onClose={() => setConfirmItem(null)}
          onBuy={() => purchase(confirmItem)}
        />
      )}
    </Modal>
  );
}
