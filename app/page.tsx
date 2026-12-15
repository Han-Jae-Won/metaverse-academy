"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { FREE_COLORS } from "@/lib/shop";
import { HALL_LIST, HALLS, type HallId } from "@/lib/halls";
import { WELCOME_GIFT, claimWelcomeGift, readInvite, rememberInviter, useShare } from "@/lib/share";
import { InstallButton } from "@/components/ui/InstallButton";

export default function Home() {
  const router = useRouter();
  const savedColor = useStore((s) => s.bodyColor);
  const setProfile = useStore((s) => s.setProfile);
  const [name, setName] = useState("");
  const [color, setColor] = useState(FREE_COLORS[0]);
  const [newcomer, setNewcomer] = useState(false);
  const [invitedHall, setInvitedHall] = useState<HallId | null>(null);
  const invitedBy = useShare((s) => (s.welcomed ? null : s.invitedBy));

  useEffect(() => {
    const load = () => {
      const s = useStore.getState();
      if (s.name) setName(s.name);
      else setNewcomer(true);
      setColor(s.bodyColor);
      const inv = readInvite();
      setInvitedHall(inv.hall);
      if (useShare.persist.hasHydrated()) rememberInviter(inv.ref);
      else useShare.persist.onFinishHydration(() => rememberInviter(inv.ref));
    };
    if (useStore.persist.hasHydrated()) load();
    else return useStore.persist.onFinishHydration(load);
  }, []);

  const lastHall = useStore((s) => s.lastHall);
  const enter = (hall: HallId) => {
    const n = name.trim().slice(0, 12);
    if (!n) return;
    setProfile(n, color);
    claimWelcomeGift();
    router.push(`/campus/${hall}`);
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-gradient-to-b from-sky-300 via-sky-200 to-emerald-200 p-4">
      <div className="w-full max-w-2xl rounded-3xl bg-white/90 p-8 shadow-2xl backdrop-blur">
        <div className="text-center">
          <div className="text-6xl">🏫</div>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-800">메타버스 학원</h1>
          <p className="mt-2 text-slate-600">
            3D 캠퍼스를 걸어 다니며 <b>영어</b>와 <b>파이썬</b>을 배우고 수료증을 받아요.
            <br />
            동물원, 명상관, 뉴스관에서 쉬어 가도 좋아요!
          </p>
        </div>

        {invitedBy && (
          <div className="mt-4 rounded-2xl bg-amber-100 px-4 py-3 text-center text-sm font-semibold text-amber-900">
            🎁 <b>{invitedBy}</b>님이 초대했어요! 처음 입장하면 환영 선물 🪙{WELCOME_GIFT}을 받아요.
            {invitedHall && (
              <span className="block text-xs font-medium text-amber-800">
                {HALLS[invitedHall].emoji} {HALLS[invitedHall].name}에서 기다리고 있어요
              </span>
            )}
          </div>
        )}

        {newcomer && !invitedBy && (
          <ul className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] leading-tight text-slate-600 sm:text-xs">
            <li className="rounded-xl bg-sky-50 p-2"><div className="text-xl">📚</div>강의 듣고 퀴즈<br />수료증 받기</li>
            <li className="rounded-xl bg-amber-50 p-2"><div className="text-xl">🎮</div>미니게임 10종<br />코인 모으기</li>
            <li className="rounded-xl bg-emerald-50 p-2"><div className="text-xl">✈️</div>세계 명소 114곳<br />여권 도장</li>
          </ul>
        )}

        <label className="mt-5 block text-sm font-semibold text-slate-700">이름 (수료증에 들어가요)</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && enter(invitedHall ?? lastHall ?? "conversation")}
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

        <div className="mt-6 text-sm font-semibold text-slate-700">어느 관으로 들어갈까요?</div>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {HALL_LIST.map((h) => (
            <button
              key={h.id}
              onClick={() => enter(h.id)}
              disabled={!name.trim()}
              className={`rounded-2xl bg-gradient-to-br ${h.card} p-4 ${invitedHall === h.id ? "ring-4 ring-amber-400" : ""} text-left text-white shadow-lg transition hover:scale-[1.03] disabled:opacity-40 disabled:hover:scale-100`}
            >
              <div className="text-3xl">{h.emoji}</div>
              <div className="mt-1 text-xl font-extrabold">
                {h.name} {invitedHall === h.id ? (
                  <span className="align-middle text-xs font-semibold">· 초대</span>
                ) : (
                  lastHall === h.id && <span className="align-middle text-xs font-semibold">· 최근</span>
                )}
              </div>
              <div className="mt-1 text-xs leading-snug text-white/90">{h.tagline}</div>
              <div className="mt-2 text-sm font-bold">입장 →</div>
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-slate-500">회원가입 없이 무료로, 이 기기에 진도가 저장돼요.</p>
        <InstallButton />
      </div>
    </main>
  );
}
