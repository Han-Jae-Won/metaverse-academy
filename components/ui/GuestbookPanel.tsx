"use client";

import { useEffect, useState } from "react";
import { HALLS, type HallId } from "@/lib/halls";
import { useStore } from "@/lib/store";
import { Button, Modal } from "./Modal";
import type { GuestbookEntry } from "@/lib/guestbook";

const LIKED_KEY = "metaverse-academy-guestbook-likes";

/** Entries this browser already liked, so opening the board again does not allow another like. */
function readLiked(): Record<string, true> {
  try {
    return JSON.parse(localStorage.getItem(LIKED_KEY) ?? "{}");
  } catch {
    return {};
  }
}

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
  const [likedIds, setLikedIds] = useState<Record<string, true>>(readLiked);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/guestbook", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => alive && setEntries(d.entries))
      .catch(() => alive && setFailed(true))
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
      const d = await r.json().catch(() => ({}));
      if (r.ok) {
        setEntries(d.entries);
        setFailed(false);
        setText("");
        if (!rewardGuestbook()) showToast("✍️ 방명록을 남겼어요!");
      } else showToast(d.error ?? "방명록을 저장하지 못했어요. 잠시 뒤에 다시 해 주세요.");
    } catch {
      showToast("인터넷 연결을 확인하고 다시 해 주세요.");
    } finally {
      setBusy(false);
    }
  };

  const like = async (id: string) => {
    if (likedIds[id]) return;
    const bump = (n: number) => setEntries((list) => list.map((it) => (it.id === id ? { ...it, likes: it.likes + n } : it)));
    const keep = (liked: Record<string, true>) => {
      setLikedIds(liked);
      localStorage.setItem(LIKED_KEY, JSON.stringify(liked));
    };
    // Only entries still on the board are remembered, so the list stays short.
    const before = Object.fromEntries(entries.filter((e) => likedIds[e.id]).map((e) => [e.id, true as const]));
    keep({ ...before, [id]: true });
    bump(1);
    const r = await fetch("/api/guestbook", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => null);
    if (r?.ok) return;
    keep(before);
    bump(-1);
    const d = await r?.json().catch(() => null);
    showToast(d?.error ?? "좋아요를 보내지 못했어요. 잠시 뒤에 다시 해 주세요.");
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
        ) : failed ? (
          <div className="py-8 text-center text-sm text-slate-500">방명록을 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.</div>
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
