"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Result = { course: string; score: number; issuedAt: string; name: string };

export function VerifyForm({ initial }: { initial: string }) {
  const [serial, setSerial] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  const check = useCallback(async (s: string) => {
    if (!s.trim()) return;
    setBusy(true);
    setResult(null);
    setError(null);
    try {
      const res = await fetch(`/api/verify?s=${encodeURIComponent(s)}`);
      const data = await res.json();
      if (res.ok) setResult(data);
      else setError(data.error);
    } catch {
      setError("인터넷 연결을 확인해 주세요.");
    }
    setBusy(false);
  }, []);

  useEffect(() => {
    void check(initial);
  }, [check, initial]);

  return (
    <>
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void check(serial);
        }}
      >
        <input
          value={serial}
          onChange={(e) => setSerial(e.target.value)}
          aria-label="발급번호"
          placeholder="예: MA-EN-ABC12345"
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 rounded-xl border-2 border-slate-200 px-3 py-2 font-mono uppercase outline-none focus:border-accent"
        />
        <button disabled={busy} className="shrink-0 rounded-xl bg-accent px-5 py-2 font-semibold text-white hover:brightness-110 disabled:opacity-40">
          확인
        </button>
      </form>
      <div aria-live="polite">
        {error && <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-800">{error}</p>}
        {result && (
          <div className="mt-4 rounded-2xl bg-emerald-50 p-4">
            <div className="font-bold text-emerald-800">학원에 등록된 수료증이에요</div>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-slate-500">과정</dt>
              <dd className="font-semibold">{result.course}</dd>
              <dt className="text-slate-500">별명</dt>
              <dd className="font-semibold">{result.name}</dd>
              <dt className="text-slate-500">점수</dt>
              <dd className="font-semibold">{result.score}점</dd>
              <dt className="text-slate-500">발급일</dt>
              <dd className="font-semibold">{new Date(result.issuedAt).toLocaleDateString("ko-KR", { dateStyle: "long" })}</dd>
            </dl>
            <p className="mt-3 text-xs text-slate-500">온라인으로 혼자 본 시험이에요. 별명은 가운데를 가려서 보여 줘요.</p>
          </div>
        )}
      </div>
      <Link href="/" className="mt-5 inline-block text-sm text-slate-500 underline hover:text-ink">
        메타버스 학원 구경하기
      </Link>
    </>
  );
}
