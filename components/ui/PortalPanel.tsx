"use client";

import { HALLS, otherHall } from "@/lib/halls";
import { useStore } from "@/lib/store";
import { Button, Modal } from "./Modal";

export function PortalPanel() {
  const hallId = useStore((s) => s.hallId);
  const setPanel = useStore((s) => s.setPanel);
  const here = HALLS[hallId];
  const there = otherHall(hallId);
  return (
    <Modal title={`${there.emoji} ${there.name}으로 가는 문`}>
      <div className="space-y-4 text-center">
        <div className="text-6xl">
          {here.emoji} ➜ {there.emoji}
        </div>
        <p className="text-lg text-slate-700">
          <b>{there.name}</b>: {there.tagline}
        </p>
        <p className="text-sm text-slate-500">진도와 코인, 아이템은 그대로 가져가요. 접속한 친구들은 관마다 따로예요.</p>
        <div className="flex justify-center gap-2">
          <Button variant="ghost" onClick={() => setPanel(null)}>
            여기 있을래요
          </Button>
          <Button onClick={() => (window.location.href = `/campus/${there.id}`)}>{there.name}으로 이동</Button>
        </div>
      </div>
    </Modal>
  );
}
