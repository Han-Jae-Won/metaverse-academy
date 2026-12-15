"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { FREE_COLORS } from "@/lib/shop";

export default function Home() {
  const router = useRouter();
  const savedName = useStore((s) => s.name);
  const savedColor = useStore((s) => s.bodyColor);
  const setProfile = useStore((s) => s.setProfile);
  const [name, setName] = useState("");
  const [color, setColor] = useState(FREE_COLORS[0]);

  useEffect(() => {
    const load = () => {
      const s = useStore.getState();
      if (s.name) setName(s.name);
      setColor(s.bodyColor);
    };
    if (useStore.persist.hasHydrated()) load();
    else return useStore.persist.onFinishHydration(load);
  }, []);

  const enter = () => {
    const n = name.trim().slice(0, 12);
    if (!n) return;
    setProfile(n, color);
    router.push("/campus");
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-gradient-to-b from-sky-300 via-sky-200 to-emerald-200 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white/90 p-8 shadow-2xl backdrop-blur">
        <div className="text-center">
          <div className="text-6xl">🏫</div>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-800">메타버스 학원</h1>
          <p className="mt-2 text-slate-600">
            3D 캠퍼스를 걸어 다니며 <b>영어</b>와 <b>파이썬</b>을 배우고,
            <br />
            미니게임으로 쉬어 가요. 수료증도 받을 수 있어요!
          </p>
        </div>

        <label className="mt-6 block text-sm font-semibold text-slate-700">이름 (수료증에 들어가요)</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && enter()}
          maxLength={12}
          placeholder="예: 김민지"
          className="mt-1 w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-lg outline-none focus:border-sky-400"
          autoFocus
        />

        <label className="mt-4 block text-sm font-semibold text-slate-700">캐릭터 색</label>
        <div className="mt-2 flex gap-3">
          {Array.from(new Set([...FREE_COLORS, savedColor])).map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`h-11 w-11 rounded-full border-4 shadow ${color === c ? "border-slate-800" : "border-white"}`}
              style={{ background: c }}
              aria-label="색상 선택"
            />
          ))}
        </div>

        <button
          onClick={enter}
          disabled={!name.trim()}
          className="mt-6 w-full rounded-2xl bg-sky-500 py-4 text-lg font-bold text-white shadow-lg transition hover:bg-sky-600 disabled:opacity-40"
        >
          {savedName ? "캠퍼스로 돌아가기 →" : "입학하기 →"}
        </button>
        <p className="mt-3 text-center text-xs text-slate-500">회원가입 없이 이 기기에 진도가 저장돼요.</p>
      </div>
    </main>
  );
}
