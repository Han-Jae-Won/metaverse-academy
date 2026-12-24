"use client";

import { useEffect, useState } from "react";
import { api, useAccount } from "@/lib/account/client";
import { useStore } from "@/lib/store";
import { Button, Modal } from "./Modal";

type Ranking = { joined: boolean; rows: { me: boolean; name: string; xp: number; place: number }[] };
const MEDALS = ["🥇", "🥈", "🥉"];

export function RankingButton({ className = "" }: { className?: string }) {
  const enabled = useAccount((s) => s.enabled);
  const setPanel = useStore((s) => s.setPanel);
  if (!enabled) return null;
  return (
    <button onClick={() => setPanel("ranking")} className={className}>
      순위표
    </button>
  );
}

export function RankingPanel() {
  const loggedIn = useAccount((s) => !!s.accountId && !s.expired);
  const setPanel = useStore((s) => s.setPanel);
  const [data, setData] = useState<Ranking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async (join?: boolean) => {
    setBusy(true);
    setError(null);
    try {
      setData(await (join === undefined ? api<Ranking>("/ranking") : api<Ranking>("/ranking", "PUT", { join })));
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };
  useEffect(() => {
    void load();
  }, []);

  return (
    <Modal title="이번 주 순위표">
      <div className="space-y-4 text-slate-700">
        <p className="text-sm">이번 주에 번 경험치 순서예요. 강의, 게임, 미션으로 코인을 벌면 경험치도 올라요. 월요일마다 새로 시작해요.</p>
        {error && (
          <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
            {error}
          </p>
        )}
        {!data && !error && <p className="py-6 text-center text-sm text-slate-500">순위를 불러오는 중…</p>}
        {data && data.rows.length === 0 && (
          <p className="rounded-2xl bg-slate-50 p-6 text-center text-sm">아직 이번 주 순위에 오른 사람이 없어요. 첫 번째가 되어 볼까요?</p>
        )}
        {data && data.rows.length > 0 && (
          <ol className="space-y-1">
            {data.rows.map((r, i) => (
              <li
                key={i}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 ${r.me ? "bg-amber-100 font-bold text-amber-950" : "bg-slate-50"}`}
              >
                <span className="w-8 shrink-0 text-center font-bold">{MEDALS[r.place - 1] ?? r.place}</span>
                <span className="min-w-0 flex-1 truncate">
                  {r.name}
                  {r.me && " (나)"}
                </span>
                <span className="shrink-0 text-sm tabular-nums">{r.xp.toLocaleString("ko-KR")} XP</span>
              </li>
            ))}
          </ol>
        )}
        {!loggedIn ? (
          <Button className="w-full" onClick={() => setPanel("account")}>
            기록을 저장하고 참여하기
          </Button>
        ) : (
          data &&
          (data.joined ? (
            <button disabled={busy} onClick={() => load(false)} className="text-sm text-slate-500 underline hover:text-rose-500">
              순위표에서 빠지기
            </button>
          ) : (
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm">참여하면 내 별명과 경험치가 모두에게 보여요. 별명에 진짜 이름이 있다면 먼저 바꿔 주세요.</p>
              <Button className="mt-3 w-full" disabled={busy} onClick={() => load(true)}>
                순위표에 참여하기
              </Button>
            </div>
          ))
        )}
      </div>
    </Modal>
  );
}
