"use client";

import { useEffect, useState } from "react";
import { HALLS, type HallId } from "@/lib/halls";
import { useStore } from "@/lib/store";
import { Button, Modal } from "./Modal";
import type { GuestbookEntry } from "@/app/api/guestbook/route";

function timeAgo(iso: string) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return "방금";
  if (m < 60) return `${m}분 전`;
  if (m < 1440) return `${Math.round(m / 60)}시간 전`;
  return `${Math.round(m / 1440)}일 전`;
}

export function GuestbookPanel() {
  const name = useStore((s) => s.name);
  const hallId = useStore((s) => s.hallId);
  const rewardGuestbook = useStore((s) => s.rewardGuestbook);
  const showToast = useStore((s) => s.showToast);

  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [filterHall, setFilterHall] = useState<"all" | HallId>("all");
  const [likedIds, setLikedIds] = useState<Record<string, true>>({});

  useEffect(() => {
    let alive = true;
    fetch("/api/guestbook", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { entries: [] }))
      .then((d) => {
        if (alive && Array.isArray(d.entries)) setEntries(d.entries);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean || busy) return;
    setBusy(true);
    try {
      const r = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: name || "학생", hall: hallId, text: clean }),
      });
      if (r.ok) {
        const d = await r.json();
        if (Array.isArray(d.entries)) setEntries(d.entries);
        setText("");
        if (!rewardGuestbook()) showToast("✍️ 방명록을 남겼어요!");
      }
    } finally {
      setBusy(false);
    }
  };

  const like = async (id: string) => {
    if (likedIds[id]) return;
    setLikedIds((s) => ({ ...s, [id]: true }));
    setEntries((list) => list.map((it) => (it.id === id ? { ...it, likes: it.likes + 1 } : it)));
    await fetch("/api/guestbook", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => {});
  };

  const visible = filterHall === "all" ? entries : entries.filter((e) => e.hall === filterHall);

  return (
    <Modal title="✍️ 광장 방명록 · 오늘의 공부 다짐">
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          다녀간 흔적이나 오늘의 공부 다짐을 한 줄로 남겨 보세요. 하루 첫 작성 시 <b>🪙 +10</b>!
        </p>

        <form onSubmit={submit} className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={80}
            placeholder="예: 오늘 파이썬 3강까지 끝내고 잔다! 🔥"
            className="min-w-0 flex-1 rounded-xl border-2 border-slate-200 px-3 py-2 text-base pointer-fine:text-sm outline-none focus:border-sky-400"
          />
          <Button disabled={!text.trim() || busy} className="shrink-0 whitespace-nowrap">{busy ? "등록 중..." : "남기기"}</Button>
        </form>

        <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs font-semibold">
          <button
            onClick={() => setFilterHall("all")}
            className={`whitespace-nowrap rounded-full px-3 py-1 pointer-coarse:min-h-10 pointer-coarse:px-4 ${filterHall === "all" ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-600"}`}
          >
            전체 ({entries.length})
          </button>
          <button
            onClick={() => setFilterHall(hallId)}
            className={`whitespace-nowrap rounded-full px-3 py-1 pointer-coarse:min-h-10 pointer-coarse:px-4 ${filterHall === hallId ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-600"}`}
          >
            {HALLS[hallId].emoji} {HALLS[hallId].name}만 보기
          </button>
        </div>

        {loading ? (
          <div className="py-8 text-center text-sm text-slate-400">칠판 읽어오는 중...</div>
        ) : visible.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-400">아직 글이 없어요. 첫 번째 다짐을 남겨 보세요!</div>
        ) : (
          <div className="space-y-2 sm:max-h-80 sm:overflow-y-auto sm:pr-1 short:max-h-none">
            {visible.map((it) => {
              const h = HALLS[it.hall];
              const liked = !!likedIds[it.id];
              return (
                <div key={it.id} className="rounded-2xl border border-slate-100 bg-amber-50/50 p-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-bold text-slate-800">
                      {it.name} <span className="font-normal text-slate-400">· {h ? `${h.emoji} ${h.name}` : ""}</span>
                    </span>
                    <span>{timeAgo(it.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-700 break-keep">{it.text}</p>
                  <div className="mt-2 flex justify-end">
                    <button
                      onClick={() => like(it.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition pointer-coarse:min-h-10 pointer-coarse:px-4 ${
                        liked ? "bg-rose-100 text-rose-600" : "bg-white text-slate-500 hover:bg-rose-50 hover:text-rose-500"
                      }`}
                    >
                      {liked ? "❤️" : "🤍"} {it.likes}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
