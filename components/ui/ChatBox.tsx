"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_CHAT_LEN, sendChat, usePeers } from "@/lib/multiplayer";
import { useStore } from "@/lib/store";

/** Bottom-left chat. Enter focuses the box, Enter again sends, Esc leaves it. */
export function ChatBox() {
  const chat = usePeers((s) => s.chat);
  const myId = usePeers((s) => s.myId);
  const online = usePeers((s) => Object.keys(s.peers).length + 1);
  const connected = usePeers((s) => s.connected);
  const panel = useStore((s) => s.panel);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (useStore.getState().panel) return;
      if (e.key === "Enter" && document.activeElement !== input.current) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setOpen(true);
        requestAnimationFrame(() => input.current?.focus());
      }
    };
    // capture phase so it wins over the player's "Enter = enter building"
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [chat, open]);

  if (panel) return null;
  const recent = open ? chat.slice(-30) : chat.slice(-4).filter((c) => Date.now() - c.at < 20000);

  return (
    <div className="fixed bottom-24 left-3 z-20 w-72 max-w-[calc(100vw-1.5rem)] sm:bottom-4">
      <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-slate-700 shadow">
        <span className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-500" : "bg-slate-400"}`} />
        {connected ? `${online}명 접속 중` : "연결 중..."}
      </div>
      {recent.length > 0 && (
        <div
          ref={list}
          className={`mb-1 space-y-0.5 overflow-y-auto rounded-xl p-2 text-sm ${open ? "max-h-56 bg-slate-900/60" : "max-h-32 bg-slate-900/35"}`}
        >
          {recent.map((c) => (
            <div key={c.id} className="break-all text-white drop-shadow">
              <b className={c.from === myId ? "text-amber-300" : "text-sky-300"}>{c.name}</b> {c.text}
            </div>
          ))}
        </div>
      )}
      {open ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) sendChat(text);
            setText("");
            input.current?.blur();
            setOpen(false);
          }}
        >
          <input
            ref={input}
            value={text}
            maxLength={MAX_CHAT_LEN}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Escape") {
                input.current?.blur();
                setOpen(false);
              }
            }}
            onBlur={() => !text && setOpen(false)}
            placeholder="메시지 입력 후 Enter"
            className="w-full rounded-xl border-2 border-white/60 bg-white/95 px-3 py-2 text-sm outline-none focus:border-sky-400"
          />
        </form>
      ) : (
        <button
          onClick={() => {
            setOpen(true);
            requestAnimationFrame(() => input.current?.focus());
          }}
          className="rounded-xl bg-white/85 px-3 py-2 text-sm font-semibold text-slate-600 shadow hover:bg-white"
        >
          💬 채팅 <span className="text-xs text-slate-400">(Enter)</span>
        </button>
      )}
    </div>
  );
}
