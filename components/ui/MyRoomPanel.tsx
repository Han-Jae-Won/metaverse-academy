"use client";

import dynamic from "next/dynamic";
import { SHOP_ITEMS } from "@/lib/shop";
import { useStore } from "@/lib/store";
import { shareLink } from "@/lib/share";
import { encodeRoomData, type RoomShareData } from "@/components/scene/RoomScene";
import { Button, Modal } from "./Modal";

const RoomScene = dynamic(() => import("@/components/scene/RoomScene"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-sm font-bold text-slate-400">3D 공부방 불러오는 중...</div>,
});

export function MyRoomPanel() {
  const name = useStore((s) => s.name);
  const color = useStore((s) => s.bodyColor);
  const hat = useStore((s) => s.hat);
  const look = useStore((s) => s.look);
  const owned = useStore((s) => s.owned);
  const roomItems = useStore((s) => s.roomItems);
  const certificates = useStore((s) => s.certificates);
  const studyMinutes = useStore((s) => s.studyMinutes);
  const toggleRoomItem = useStore((s) => s.toggleRoomItem);
  const setPanel = useStore((s) => s.setPanel);

  const allRoomShop = SHOP_ITEMS.filter((i) => i.kind === "room");
  const ownedRoom = allRoomShop.filter((i) => owned.includes(i.id));

  const data: RoomShareData = {
    n: name || "학생",
    c: color,
    h: hat,
    l: look,
    r: roomItems,
    k: Object.keys(certificates).length,
    s: studyMinutes,
  };

  const shareRoom = () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://metaverse-academy.vercel.app";
    const url = `${origin}/room?d=${encodeRoomData(data)}`;
    void shareLink({
      title: `${data.n}님의 3D 공부방 · 메타버스 학원`,
      text: `🪴 ${data.n}님의 메타버스 학원 3D 공부방에 놀러 와! (수료증 ${data.k}개 · 집중 ${data.s ?? 0}분)`,
      url,
    });
  };

  return (
    <Modal title="🪴 나만의 3D 공부방">
      <div className="space-y-4">
        <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-slate-200 bg-amber-50 sm:h-72">
          <RoomScene data={data} />
          <div className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-slate-900/65 px-3 py-1 text-[11px] font-semibold text-white">
            드래그해서 360° 돌려 보기 · 벽에 수료증 {data.k}개 전시 중
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm text-slate-600">
            보유 소품 <b>{ownedRoom.length}/{allRoomShop.length}</b> · 배치 중 <b>{roomItems.length}</b>개
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setPanel("shop")}>
              🛍️ 소품 사러 가기
            </Button>
            <Button onClick={shareRoom}>🔗 내 공부방 링크 공유</Button>
          </div>
        </div>

        {ownedRoom.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 p-4 text-center text-sm text-slate-500">
            아직 공부방 소품이 없어요. 상점의 <b>🪴 공부방</b> 탭에서 화분·스탠드·지구본 등을 구입해 꾸며 보세요!
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {ownedRoom.map((item) => {
              const val = (item as { value: string }).value;
              const placed = roomItems.includes(val);
              return (
                <button
                  key={item.id}
                  onClick={() => toggleRoomItem(val)}
                  className={`rounded-xl border-2 px-3 py-2 text-left text-sm transition ${
                    placed ? "border-emerald-500 bg-emerald-50 font-bold text-emerald-900" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="mr-1.5 text-lg">{item.emoji}</span>
                  {item.name}
                  <div className="text-[11px] font-normal">{placed ? "배치 중 (누르면 치우기)" : "누르면 배치"}</div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
