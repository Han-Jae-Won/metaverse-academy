"use client";

import { teleportRequest } from "@/components/scene/Player";
import { startWalk } from "@/lib/gardenWalk";
import { POND_ENTRY, STONE_COUNT, VISITORS, VISITOR_REWARD, blooms, nextVisitor } from "@/lib/mindGarden";
import { useStore } from "@/lib/store";
import { MeditationCalendar } from "./MoodWeather";
import { MeditationStats } from "./MeditationPanels";
import { Button, Modal, ProgressBar } from "./Modal";

/** At the pond: how it has grown, and the slow walk round it. */
export function LotusPanel() {
  const days = useStore((s) => s.meditation.days);
  const setPanel = useStore((s) => s.setPanel);
  const n = blooms(days);
  const next = nextVisitor(n);
  return (
    <Modal title="🪷 마음 연못">
      <div className="space-y-5">
        <MeditationStats />
        <section className="rounded-2xl bg-accent/10 p-5">
          <h3 className="text-lg font-bold text-ink">천천히 걷기</h3>
          <p className="mt-1 break-keep leading-relaxed text-slate-700">
            연못을 두른 디딤돌 {STONE_COUNT}개를 한 숨에 하나씩 밟으며 한 바퀴 돌아요. 빛나는 돌에 서서 숨을 쉬면 다음 돌이 켜져요. 1분쯤 걸려요.
          </p>
          <Button
            className="mt-3"
            onClick={() => {
              teleportRequest.current = [...POND_ENTRY];
              setPanel(null);
              startWalk();
            }}
          >
            걷기 시작
          </Button>
        </section>
        <section>
          <h3 className="font-bold text-ink">{next ? `${next.name}까지 ${next.days - n}일` : "연못 친구가 모두 찾아왔어요"}</h3>
          <p className="mb-2 mt-1 break-keep text-slate-600">명상한 날마다 연꽃이 한 송이 피어요. 며칠 쉬어도 핀 꽃은 지지 않아요. 새 친구가 올 때마다 코인 {VISITOR_REWARD}개를 받아요.</p>
          {next && <ProgressBar value={n / next.days} />}
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {VISITORS.map((v) => (
              <li key={v.id} className={`rounded-2xl px-2 py-3 text-center ${n >= v.days ? "bg-accent/10" : "bg-slate-50"}`}>
                <span className={`block text-3xl ${n >= v.days ? "" : "opacity-35 grayscale"}`}>{v.emoji}</span>
                <span className="mt-1 block break-keep text-sm font-bold text-ink">{v.name}</span>
                <span className="text-sm text-slate-600">{n >= v.days ? "찾아왔어요" : `${v.days}일째`}</span>
              </li>
            ))}
          </ul>
        </section>
        <MeditationCalendar />
      </div>
    </Modal>
  );
}
