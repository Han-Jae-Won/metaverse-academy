"use client";

import { HALL_LIST, HALLS } from "@/lib/halls";
import { useStore } from "@/lib/store";
import { useLobbyCounts } from "@/lib/lobby";
import { Modal } from "./Modal";

/** The door in every hall: pick any other hall to walk into, with live occupancy badges. */
export function PortalPanel() {
  const hallId = useStore((s) => s.hallId);
  const here = HALLS[hallId];
  const { counts, total, busiest } = useLobbyCounts();
  const others = [...HALL_LIST.filter((h) => h.id !== hallId)].sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0));

  return (
    <Modal title="🚪 다른 관으로 가기">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
        <span>
          지금은 <b>{here.emoji} {here.name}</b>에 있어요. 진도·코인·아이템은 그대로 가져가요.
        </span>
        {total > 0 && (
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-emerald-700 shadow-sm">
            🟢 전체 {total}명 접속 중
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {others.map((h) => {
          const n = counts[h.id] ?? 0;
          const hot = busiest === h.id && n > 0;
          return (
            <button
              key={h.id}
              onClick={() => (window.location.href = `/campus/${h.id}`)}
              className={`rounded-2xl bg-gradient-to-br ${h.card} p-4 text-left text-white shadow-lg transition hover:scale-[1.03]`}
            >
              <div className="flex items-start justify-between">
                <div className="text-3xl">{h.emoji}</div>
                {n > 0 && (
                  <span className="rounded-full bg-black/30 px-2 py-0.5 text-[11px] font-bold">
                    {hot ? "🔥" : "🟢"} {n}명
                  </span>
                )}
              </div>
              <div className="mt-1 text-lg font-extrabold">{h.name}</div>
              <div className="mt-1 text-xs leading-snug text-white/90">{h.tagline}</div>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
