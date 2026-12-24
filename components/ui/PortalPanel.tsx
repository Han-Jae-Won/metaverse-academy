"use client";

import { HALL_LIST, HALLS } from "@/lib/halls";
import { useStore } from "@/lib/store";
import { useLobbyCounts } from "@/lib/lobby";
import { HallCard } from "./HallCard";
import { Modal } from "./Modal";

/** The door in every hall: pick any other hall to walk into, with live occupancy badges. */
export function PortalPanel() {
  const hallId = useStore((s) => s.hallId);
  const here = HALLS[hallId];
  const { counts, total, busiest } = useLobbyCounts();
  const others = [...HALL_LIST.filter((h) => h.id !== hallId)].sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0));

  return (
    <Modal title="🚪 다른 관으로 가기">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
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
            <HallCard key={h.id} hall={h} count={n} badge={hot ? "북적여요" : undefined} onClick={() => (window.location.href = `/campus/${h.id}`)} />
          );
        })}
      </div>
    </Modal>
  );
}
