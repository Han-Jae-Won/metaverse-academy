"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { EllipsisVertical, MessageCircle, SendHorizontal } from "lucide-react";
import { type ChatLine, MAX_CHAT_LEN, sendChat, showAllPeers, usePeers } from "@/lib/multiplayer";
import { useStore } from "@/lib/store";
import { ChatReport } from "./ChatReport";

/** Bottom-left chat. Enter focuses the box, Enter again sends, Esc leaves it. */
export function ChatBox() {
  const chat = usePeers((s) => s.chat);
  const myId = usePeers((s) => s.myId);
  const online = usePeers((s) => Object.keys(s.peers).length + 1);
  const connected = usePeers((s) => s.connected);
  const panel = useStore((s) => s.panel);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<ChatLine | null>(null);
  const closeReport = useCallback(() => setPicked(null), []);
  const hiddenCount = usePeers((s) => Object.keys(s.hidden).length);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (picked || useStore.getState().panel) return;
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
  }, [picked]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [chat, open]);

  if (panel) return null;
  const recent = open ? chat.slice(-30) : chat.slice(-4).filter((c) => Date.now() - c.at < 20000);

  return (
    <div className="pointer-events-none fixed bottom-[max(13rem,calc(var(--kb,0px)+0.5rem))] left-3 z-20 w-72 max-w-[calc(100vw-1.5rem)] sm:bottom-[max(1rem,calc(var(--kb,0px)+0.5rem))] sm:left-4 pointer-coarse:sm:bottom-[max(13rem,calc(var(--kb,0px)+0.5rem))] short:bottom-[max(9.5rem,calc(var(--kb,0px)+0.5rem))] [&>*]:pointer-events-auto">
      <div className="glass mr-1.5 inline-flex h-8 align-middle items-center gap-1.5 rounded-full px-3 text-xs font-semibold">
        <span className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-500" : "bg-slate-400"}`} />
        {connected ? (
          <span>
            {online}명<span className="max-sm:hidden short:hidden"> 접속 중</span>
          </span>
        ) : (
          "연결 중..."
        )}
      </div>
      {picked && <ChatReport line={picked} onClose={closeReport} />}
      {open && hiddenCount > 0 && (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={showAllPeers}
          className="glass inline-flex h-8 items-center rounded-full px-3 align-middle text-xs font-semibold hover:bg-white pointer-coarse:h-11"
        >
          숨긴 친구 {hiddenCount}명 다시 보기
        </button>
      )}
      {recent.length > 0 && (
        <div
          ref={list}
          className={`mb-1 space-y-0.5 overflow-y-auto rounded-xl p-2 text-sm ${open ? "max-h-56 bg-ink/70" : "max-h-32 bg-ink/50"}`}
        >
          {recent.map((c) =>
            c.from === myId ? (
              <div key={c.id} className="break-all text-white drop-shadow">
                <b className="text-amber-300">{c.name}</b> {c.text}
              </div>
            ) : (
              <button
                key={c.id}
                type="button"
                // keeps the keyboard and the open chat in place while a message is picked
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setPicked(c)}
                aria-label={`${c.name}: ${c.text}. 숨기거나 신고하기`}
                className="flex w-full items-start gap-1 rounded-md text-left text-white drop-shadow hover:bg-white/15 pointer-coarse:min-h-9 pointer-coarse:items-center"
              >
                <span className="min-w-0 flex-1 break-all">
                  <b className="text-sky-300">{c.name}</b> {c.text}
                </span>
                <EllipsisVertical size={16} aria-hidden className="mt-0.5 shrink-0 opacity-70" />
              </button>
            ),
          )}
        </div>
      )}
      {open ? (
        <form
          className="flex gap-1.5"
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
            placeholder="메시지를 입력하세요"
            enterKeyHint="send"
            className="min-w-0 flex-1 rounded-xl border-2 border-white/60 bg-white/95 px-3 py-2 text-base outline-none focus:border-accent pointer-fine:text-sm"
          />
          <button className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-white" aria-label="보내기">
            <SendHorizontal size={19} />
          </button>
        </form>
      ) : (
        <button
          onClick={() => {
            // focus inside the tap itself, or iPhones do not bring up the keyboard
            flushSync(() => setOpen(true));
            input.current?.focus();
          }}
          className="glass inline-flex h-11 align-middle items-center gap-2 rounded-2xl px-3.5 text-sm font-semibold hover:bg-white"
          aria-label="채팅"
        >
          <MessageCircle size={18} /> <span className="max-sm:hidden">채팅</span> <kbd className="hidden font-sans text-xs font-medium text-slate-500 sm:inline">Enter</kbd>
        </button>
      )}
    </div>
  );
}
