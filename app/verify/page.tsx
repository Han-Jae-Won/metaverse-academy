import type { Metadata } from "next";
import { VerifyForm } from "./VerifyForm";

export const metadata: Metadata = {
  title: "수료증 진위 확인",
  description: "발급번호로 메타버스 학원 수료증이 진짜인지 확인해요.",
  alternates: { canonical: "/verify" },
};

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ s?: string | string[] }> }) {
  const { s } = await searchParams;
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#eef2f0] p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 text-slate-700 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-ink">수료증 진위 확인</h1>
        <p className="mt-2 text-sm">수료증 왼쪽 아래의 발급번호를 넣어 주세요.</p>
        <VerifyForm initial={typeof s === "string" ? s.slice(0, 40) : ""} />
      </div>
    </main>
  );
}
