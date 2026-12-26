"use client";

import { useEffect, useState } from "react";
import type { SetupRow } from "@/lib/setup";

/** Which features are off in this deployment, and which value would turn them on. */
export function SetupCheck({ pw }: { pw: string }) {
  const [rows, setRows] = useState<SetupRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/setup", { headers: { "x-admin-password": pw }, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => active && setRows(d.rows))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [pw]);

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="font-bold text-slate-800">설정 점검</h2>
      <p className="mb-3 mt-1 text-sm text-slate-500">값이 없는 기능은 오류 없이 숨거나 기본값으로 바뀌어요. 값은 Vercel 프로젝트의 Environment Variables에서 넣고 다시 배포하면 켜져요.</p>
      {failed && <p className="text-sm text-rose-600">점검 결과를 불러오지 못했어요. 새로 고침해 주세요.</p>}
      {!rows && !failed && <p className="text-sm text-slate-500">확인하는 중...</p>}
      <ul className="divide-y divide-slate-100">
        {rows?.map((r) => (
          <li key={r.id} data-setup={r.id} className="flex gap-3 py-3 text-sm">
            <span
              className={`h-fit w-20 shrink-0 rounded-full py-0.5 text-center text-xs font-bold ${
                r.broken ? "bg-rose-100 text-rose-800" : r.on ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
              }`}
            >
              {r.broken ? "연결 안 됨" : r.on ? "켜짐" : "꺼짐"}
            </span>
            <div className="min-w-0">
              <div className="font-semibold text-slate-800">{r.name}</div>
              {r.broken && <p className="mt-0.5 text-rose-700">{r.broken}</p>}
              {!r.on && (
                <p className="mt-0.5 text-slate-600">
                  <code className="break-all rounded bg-slate-100 px-1.5 py-0.5 text-xs">{r.missing.join(", ")}</code> 값이 없어요. {r.without}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
