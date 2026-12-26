"use client";

import { useEffect, useState } from "react";
import { HALLS, isHallId } from "@/lib/halls";
import { REPORT_REASONS, type ChatReport } from "@/lib/reports";

/** Admin list of reported chat messages. */
export function ReportsTab({ password }: { password: string }) {
  const [reports, setReports] = useState<ChatReport[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetch("/api/admin/reports", { headers: { "x-admin-password": password }, cache: "no-store" })
      .then(async (r) => {
        const d = await r.json();
        if (r.ok) setReports(d.reports);
        else setError(d.error);
      })
      .catch(() => setError("신고를 불러오지 못했어요."));
  }, [password]);

  const done = async (id: string) => {
    const r = await fetch(`/api/admin/reports?id=${id}`, { method: "DELETE", headers: { "x-admin-password": password } }).catch(() => null);
    if (r?.ok) setReports((list) => list?.filter((x) => x.id !== id) ?? null);
    else setError("지우지 못했어요. 잠시 뒤에 다시 해 주세요.");
  };

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="font-bold text-slate-800">채팅 신고{reports ? ` (${reports.length}건)` : ""}</h2>
      <p className="mt-1 text-xs text-slate-500">신고한 사람의 화면에서 보낸 내용이라 참고용이에요. 나쁜 말은 ♡로 가려져 있어요. 90일이 지나면 저절로 지워져요.</p>
      {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
      {!reports && !error && <p className="mt-3 text-sm text-slate-500">불러오는 중...</p>}
      {reports?.length === 0 && <p className="mt-3 text-sm text-slate-500">들어온 신고가 없어요.</p>}
      <ul className="mt-3 space-y-2">
        {reports?.map((r) => (
          <li key={r.id} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 text-sm">
            <div className="min-w-0 flex-1 break-all">
              <div className="text-xs text-slate-500">
                <b className="text-rose-700">{REPORT_REASONS[r.reason]}</b> · {isHallId(r.hall) ? HALLS[r.hall].name : r.hall} · {new Date(r.createdAt).toLocaleString("ko-KR")}
              </div>
              {r.recent.map((t, i) => (
                <p key={i} className="mt-1 text-slate-500">
                  {r.name}: {t}
                </p>
              ))}
              <p className="mt-1 font-semibold text-slate-800">
                {r.name}: {r.text}
              </p>
            </div>
            <button onClick={() => void done(r.id)} className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-100">
              확인했어요
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
