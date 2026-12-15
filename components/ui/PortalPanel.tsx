"use client";

import { HALL_LIST, HALLS } from "@/lib/halls";
import { useStore } from "@/lib/store";
import { Modal } from "./Modal";

/** The door in every hall: pick any other hall to walk into. */
export function PortalPanel() {
  const hallId = useStore((s) => s.hallId);
  const here = HALLS[hallId];
  return (
    <Modal title="🚪 다른 관으로 가기">
      <p className="mb-4 text-slate-600">
        지금은 <b>{here.emoji} {here.name}</b>에 있어요. 진도와 코인, 아이템은 그대로 가져가요. 접속한 친구들은 관마다 따로예요.
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {HALL_LIST.filter((h) => h.id !== hallId).map((h) => (
          <button
            key={h.id}
            onClick={() => (window.location.href = `/campus/${h.id}`)}
            className={`rounded-2xl bg-gradient-to-br ${h.card} p-4 text-left text-white shadow-lg transition hover:scale-[1.03]`}
          >
            <div className="text-3xl">{h.emoji}</div>
            <div className="mt-1 text-lg font-extrabold">{h.name}</div>
            <div className="mt-1 text-xs leading-snug text-white/90">{h.tagline}</div>
          </button>
        ))}
      </div>
    </Modal>
  );
}
