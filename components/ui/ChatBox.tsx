"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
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
    <div className="pointer-events-none fixed bottom-52 left-3 z-20 w-72 max-w-[calc(100vw-1.5rem)] sm:bottom-4 sm:left-4 [&>*]:pointer-events-auto">
      <div className="glass mr-1.5 inline-flex h-8 align-middle items-center gap-1.5 rounded-full px-3 text-xs font-semibold">
        <span className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-500" : "bg-slate-400"}`} />
        {connected ? `${online}명 접속 중` : "연결 중..."}
      </div>
      {recent.length > 0 && (
        <div
          ref={list}
          className={`mb-1 space-y-0.5 overflow-y-auto rounded-xl p-2 text-sm ${open ? "max-h-56 bg-ink/70" : "max-h-32 bg-ink/50"}`}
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
            className="w-full rounded-xl border-2 border-white/60 bg-white/95 px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </form>
      ) : (
        <button
          onClick={() => {
            setOpen(true);
            requestAnimationFrame(() => input.current?.focus());
          }}
          className="glass inline-flex h-11 align-middle items-center gap-2 rounded-2xl px-3.5 text-sm font-semibold hover:bg-white"
        >
          <MessageCircle size={18} /> 채팅 <span className="hidden text-xs font-medium text-slate-500 sm:inline">Enter</span>
        </button>
      )}
    </div>
  );
}
