"use client";

import { useState } from "react";
import { FREE_COLORS, SHOP_ITEMS, SHOP_TABS, type ShopItem } from "@/lib/shop";
import { useStore } from "@/lib/store";
import { Modal } from "./Modal";

export function ShopPanel() {
  const coins = useStore((s) => s.coins);
  const owned = useStore((s) => s.owned);
  const hat = useStore((s) => s.hat);
  const color = useStore((s) => s.bodyColor);
  const look = useStore((s) => s.look);
  const roomItems = useStore((s) => s.roomItems);
  const buy = useStore((s) => s.buy);
  const setHat = useStore((s) => s.setHat);
  const setLook = useStore((s) => s.setLook);
  const toggleRoomItem = useStore((s) => s.toggleRoomItem);
  const setBodyColor = useStore((s) => s.setBodyColor);
  const setPanel = useStore((s) => s.setPanel);
  const showToast = useStore((s) => s.showToast);
  const [tab, setTab] = useState<ShopItem["kind"]>("hat");

  const isOn = (item: ShopItem) => {
    switch (item.kind) {
      case "hat":
        return hat === item.hat;
      case "color":
        return color === item.color;
      case "emote":
        return owned.includes(item.id);
      case "room":
        return roomItems.includes(item.value);
      default:
        return look[item.kind] === item.value;
    }
  };

  const act = (item: ShopItem) => {
    if (!owned.includes(item.id)) {
      if (!buy(item.id, item.price)) {
        showToast(`코인이 ${item.price - coins}개 모자라요. 강의, 게임, 보물찾기로 모아 봐요!`);
        return;
      }
      showToast(
        item.kind === "emote"
          ? `${item.emoji} ${item.name} 이모트를 아래 버튼에서 쓸 수 있어요!`
          : item.kind === "room"
            ? `${item.emoji} ${item.name} 구입 완료! 나만의 공부방에 바로 놓았어요 🪴`
            : `${item.emoji} ${item.name} 구입 완료!`,
      );
    }
    switch (item.kind) {
      case "hat":
        setHat(hat === item.hat ? "none" : item.hat);
        break;
      case "color":
        setBodyColor(item.color);
        break;
      case "emote":
        break;
      case "room":
        toggleRoomItem(item.value);
        break;
      default:
        setLook(item.kind, look[item.kind] === item.value ? "" : item.value);
    }
  };

  const items = SHOP_ITEMS.filter((i) => i.kind === tab);
  const ownedCount = SHOP_ITEMS.filter((i) => owned.includes(i.id)).length;

  return (
    <Modal title="🛍️ 상점">
      <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3">
        <span className="text-sm text-slate-700">
          강의, 게임, 보물찾기로 코인을 모아요 · 모은 아이템 {ownedCount}/{SHOP_ITEMS.length}
        </span>
        <span className="shrink-0 whitespace-nowrap text-xl font-extrabold text-amber-600">🪙 {coins}</span>
      </div>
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
      </div>
      {tab === "color" && (
        <>
          <h3 className="mb-2 text-sm font-bold text-slate-600">무료 색상</h3>
          <div className="mb-4 flex gap-2">
            {FREE_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setBodyColor(c)}
                className={`h-10 w-10 rounded-full border-4 ${color === c ? "border-slate-800" : "border-white"} shadow`}
                style={{ background: c }}
                aria-label="색상 선택"
              />
            ))}
          </div>
        </>
      )}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {items.map((item) => {
          const has = owned.includes(item.id);
          const on = has && isOn(item);
          const swatch = item.kind === "color" ? item.color : item.kind === "ride" ? item.value : null;
          return (
            <button
              key={item.id}
              onClick={() => act(item)}
              className={`rounded-2xl border-2 p-3 text-left transition hover:border-slate-300 ${on ? "border-emerald-500 bg-emerald-50" : "border-slate-100 bg-white"}`}
            >
              <div className="flex items-center gap-2">
                {swatch ? <span className="h-6 w-6 shrink-0 rounded-full shadow-inner" style={{ background: swatch }} /> : <span className="text-2xl">{item.emoji}</span>}
                <span className="font-semibold text-slate-800">{item.name}</span>
              </div>
              {"desc" in item && item.desc && <div className="mt-1 text-xs text-slate-500">{item.desc}</div>}
              <div className="mt-2 text-sm">
                {item.kind === "emote" && has ? (
                  <span className="font-semibold text-emerald-600">보유 · 아래 버튼에서 사용</span>
                ) : on ? (
                  <span className="font-semibold text-emerald-600">착용 중 {item.kind !== "color" && "(누르면 벗기)"}</span>
                ) : has ? (
                  <span className="text-sky-600">보유 · 누르면 착용</span>
                ) : (
                  <span className={coins >= item.price ? "text-amber-600" : "text-slate-400"}>🪙 {item.price}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
      {tab === "ride" && <p className="mt-3 text-xs text-slate-500">✈️ 비행기 꼬리와 엔진, 🚁 헬리콥터 몸통, 🎈 열기구 줄무늬, 🚆 기차 기관차, 🚗 자동차 색이 바뀌어요.</p>}
      {tab === "room" && (
        <div className="mt-3 flex items-center justify-between rounded-2xl bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
          <span>🪴 구입한 소품은 나만의 3D 공부방 책상에 바로 배치돼요!</span>
          <button
            onClick={() => setPanel("myroom")}
            className="rounded-full bg-emerald-600 px-3 py-1 font-bold text-white hover:bg-emerald-500"
          >
            내 공부방 열기 →
          </button>
        </div>
      )}
    </Modal>
  );
}
