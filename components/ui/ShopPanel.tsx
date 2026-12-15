"use client";

import { FREE_COLORS, SHOP_ITEMS, type ShopItem } from "@/lib/shop";
import { useStore } from "@/lib/store";
import { Modal } from "./Modal";

export function ShopPanel() {
  const coins = useStore((s) => s.coins);
  const owned = useStore((s) => s.owned);
  const hat = useStore((s) => s.hat);
  const color = useStore((s) => s.bodyColor);
  const buy = useStore((s) => s.buy);
  const setHat = useStore((s) => s.setHat);
  const setBodyColor = useStore((s) => s.setBodyColor);
  const showToast = useStore((s) => s.showToast);

  const act = (item: ShopItem) => {
    const has = owned.includes(item.id);
    if (!has) {
      if (!buy(item.id, item.price)) {
        showToast(`코인이 ${item.price - coins}개 모자라요. 강의와 게임으로 모아 봐요!`);
        return;
      }
      showToast(`${item.emoji} ${item.name} 구입 완료!`);
    }
    if (item.kind === "hat") setHat(hat === item.hat ? "none" : item.hat);
    else setBodyColor(item.color);
  };

  return (
    <Modal title="🛍️ 상점">
      <div className="mb-4 flex items-center justify-between rounded-2xl bg-amber-50 px-4 py-3">
        <span className="text-slate-700">강의 완료, 게임, 수료로 코인을 모아요.</span>
        <span className="text-xl font-extrabold text-amber-600">🪙 {coins}</span>
      </div>
      <h3 className="mb-2 font-bold text-slate-700">무료 색상</h3>
      <div className="mb-5 flex gap-2">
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
      <h3 className="mb-2 font-bold text-slate-700">아이템</h3>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {SHOP_ITEMS.map((item) => {
          const has = owned.includes(item.id);
          const equipped = (item.kind === "hat" && hat === item.hat) || (item.kind === "color" && color === item.color);
          return (
            <button
              key={item.id}
              onClick={() => act(item)}
              className={`rounded-2xl border-2 p-3 text-left transition hover:scale-[1.02] ${
                equipped ? "border-emerald-500 bg-emerald-50" : "border-slate-100 bg-white"
              }`}
            >
              <div className="flex items-center gap-2">
                {item.kind === "color" ? (
                  <span className="h-6 w-6 rounded-full" style={{ background: item.color }} />
                ) : (
                  <span className="text-2xl">{item.emoji}</span>
                )}
                <span className="font-semibold text-slate-800">{item.name}</span>
              </div>
              <div className="mt-2 text-sm">
                {equipped ? (
                  <span className="font-semibold text-emerald-600">착용 중{item.kind === "hat" ? " (누르면 벗기)" : ""}</span>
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
    </Modal>
  );
}
