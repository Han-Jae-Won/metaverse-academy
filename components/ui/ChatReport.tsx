"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { EyeOff, X } from "lucide-react";
import { type ChatLine, hidePeer, usePeers } from "@/lib/multiplayer";
import { REPORT_REASONS, type ReportReason } from "@/lib/reports";
import { useStore } from "@/lib/store";

const RECENT = 5;

/** What to do about one message: hide the person, or report it (which hides them too). */
export function ChatReport({ line, onClose }: { line: ChatLine; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const toast = useStore((s) => s.showToast);

  const hide = () => {
    hidePeer(line.from);
    toast(`🙈 ${line.name}님의 말을 숨겼어요. 채팅을 열면 다시 볼 수 있어요.`);
    onClose();
  };

  const report = async (reason: ReportReason) => {
    setBusy(true);
    const recent = usePeers.getState().chat.filter((c) => c.from === line.from && c.id !== line.id && c.at <= line.at);
    // Hidden first: whatever happens to the report, the person stops seeing it.
    hidePeer(line.from);
    const r = await fetch("/api/report", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ reason, hall: useStore.getState().hallId, name: line.name, text: line.text, recent: recent.slice(-RECENT).map((c) => c.text) }),
    }).catch(() => null);
    toast(r?.ok ? "🚨 신고했어요. 이 친구의 말은 이제 보이지 않아요." : "신고는 보내지 못했지만, 이 친구의 말은 숨겼어요.");
    onClose();
  };

  useEffect(() => {
    // capture phase, so Esc closes only this window and Enter does not also open a building
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" && e.key !== "Enter") return;
      e.stopImmediatePropagation();
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/45 p-3 pb-[max(0.75rem,var(--kb,0px))]" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${line.name}님의 말 숨기거나 신고하기`}
        onMouseDown={(e) => e.preventDefault()}
        className="max-h-full w-full max-w-sm short:max-w-lg overflow-y-auto rounded-2xl bg-white p-4 text-sm text-ink shadow-xl"
      >
        <div className="flex items-start gap-2">
          <p className="line-clamp-2 min-w-0 flex-1 break-all">
            <b>{line.name}</b> {line.text}
          </p>
          <button type="button" autoFocus onClick={onClose} aria-label="닫기" className="-mr-1 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 pointer-coarse:h-11 pointer-coarse:w-11">
            <X size={18} />
          </button>
        </div>
        <button type="button" disabled={busy} onClick={hide} className="mt-1 flex min-h-11 w-full items-center gap-2 rounded-xl bg-slate-100 px-3 font-semibold hover:bg-slate-200 disabled:opacity-40">
          <EyeOff size={17} aria-hidden /> 이 친구 숨기기
        </button>
        <p className="mb-1 mt-3 font-semibold text-slate-600">신고하기 (어떤 점이 안 좋았나요?)</p>
        <div className="grid gap-1 short:grid-cols-2">
          {(Object.keys(REPORT_REASONS) as ReportReason[]).map((k) => (
            <button key={k} type="button" disabled={busy} onClick={() => void report(k)} className="min-h-10 rounded-xl px-3 text-left font-medium text-rose-700 ring-1 ring-inset ring-rose-200 hover:bg-rose-50 disabled:opacity-40 pointer-coarse:min-h-11">
              {REPORT_REASONS[k]}
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
