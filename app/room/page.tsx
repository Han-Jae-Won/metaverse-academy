"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { decodeRoomData, type RoomShareData } from "@/lib/room";

const RoomScene = dynamic(() => import("@/components/scene/RoomScene"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-lg font-bold text-slate-500">방 문을 여는 중...</div>,
});

const FALLBACK: RoomShareData = {
  n: "메타버스 학생",
  c: "#60a5fa",
  h: "grad",
  r: ["plant", "lamp", "globe", "books", "bed", "sofa", "table", "bookshelf", "clock", "painting"],
  k: 2,
  s: 75,
};

function RoomView() {
  const params = useSearchParams();
  const raw = params.get("d");
  const data = (raw ? decodeRoomData(raw) : null) ?? FALLBACK;
  const [using, setUsing] = useState<string | null>(null);
  const inviteHref = `/campus/conversation?ref=${encodeURIComponent(data.n)}`;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-amber-100 via-sky-100 to-emerald-100 p-4">
      <div className="w-full max-w-2xl rounded-3xl bg-white/95 p-5 shadow-2xl backdrop-blur sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800">🏠 {data.n}님의 방</h1>
            <p className="text-sm text-slate-500">
              수료증 <b>{data.k}개</b> · 누적 집중 <b>{data.s ?? 0}분</b> · 놓은 물건 <b>{data.r.length}개</b>
            </p>
          </div>
          <Link
            href={inviteHref}
            className="rounded-full bg-sky-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-sky-400"
          >
            나도 바로 입장하기 →
          </Link>
        </div>

        <div className="mt-4 h-80 w-full overflow-hidden rounded-2xl border border-slate-200 sm:h-96">
          <RoomScene data={data} using={using} onUse={(v) => setUsing(using === v ? null : v)} />
        </div>

        <p className="mt-3 text-center text-xs text-slate-500">
          방을 돌려 보고, 침대나 소파를 눌러 보세요! 위 버튼으로 입장하면 <b>{data.n}</b>님의 초대 환영 선물 🪙50을 받아요.
        </p>
      </div>
    </main>
  );
}

export default function RoomSharePage() {
  return (
    <Suspense fallback={<div className="flex h-dvh items-center justify-center text-slate-600">방 문을 여는 중...</div>}>
      <RoomView />
    </Suspense>
  );
}
