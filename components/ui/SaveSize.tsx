"use client";

import { useState } from "react";
import { localUsage } from "@/lib/account/client";
import { MAX_SAVE_BYTES } from "@/lib/account/sections";
import { ProgressBar } from "./Modal";

const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)}KB`;

/** Shows how close this learner's progress is to the size one account may save. */
export function SaveSize() {
  const [{ bytes, ratio, parts }] = useState(localUsage);
  const full = ratio > 1;
  const close = ratio >= 0.8;
  return (
    <div className="text-sm">
      <div className="mb-1.5 flex justify-between">
        <span className="font-semibold">저장 공간</span>
        <span className="tabular-nums">
          {kb(bytes)} / {MAX_SAVE_BYTES / 1000}KB ({Math.ceil(ratio * 100)}%)
        </span>
      </div>
      <ProgressBar value={Math.min(1, ratio)} color={full ? "bg-rose-500" : close ? "bg-amber-500" : "bg-emerald-600"} />
      {close && (
        <p className={`mt-2 rounded-xl px-3 py-2 font-semibold ${full ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-800"}`}>
          {full ? "저장 공간이 꽉 차서 새 기록이 서버에 저장되지 않아요. 기록은 이 기기에 남아 있어요." : "저장 공간이 거의 찼어요. 꽉 차면 새 기록이 서버에 저장되지 않아요."}
        </p>
      )}
      <details className="mt-2 text-xs text-slate-500">
        <summary className="cursor-pointer py-1 pointer-coarse:py-3">무엇이 자리를 차지하나요?</summary>
        <ul className="mt-1 space-y-1">
          {parts.map((p) => (
            <li key={p.id} className="flex justify-between">
              <span>{p.label}</span>
              <span className="tabular-nums">{kb(p.bytes)}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
