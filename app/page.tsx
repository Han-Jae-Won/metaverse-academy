"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { FREE_COLORS } from "@/lib/shop";
import { HALL_LIST, HALLS, type HallId } from "@/lib/halls";
import { WELCOME_GIFT, claimWelcomeGift, readInvite, rememberInviter, useShare } from "@/lib/share";
import { InstallButton } from "@/components/ui/InstallButton";
import { AccountButton, AccountPanel, AccountSync } from "@/components/ui/AccountPanel";
import { useLobbyCounts } from "@/lib/lobby";

export default function Home() {
  const router = useRouter();
  const savedColor = useStore((s) => s.bodyColor);
  const setProfile = useStore((s) => s.setProfile);
  const ensureGuestName = useStore((s) => s.ensureGuestName);
  const [name, setName] = useState("");
  const [color, setColor] = useState(FREE_COLORS[0]);
  const [newcomer, setNewcomer] = useState(false);
  const [invitedHall, setInvitedHall] = useState<HallId | null>(null);
  const invitedBy = useShare((s) => (s.welcomed ? null : s.invitedBy));
  const { counts, total, busiest } = useLobbyCounts();
  const accountOpen = useStore((s) => s.panel === "account");
  const storedName = useStore((s) => s.name);

  // Loading an account brings its nickname and colour along.
  useEffect(() => {
    if (storedName) setName(storedName);
    setColor(savedColor);
  }, [storedName, savedColor]);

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
    if (n) {
      setProfile(n, color);
    } else {
      ensureGuestName();
      useStore.getState().setBodyColor(color);
    }
    claimWelcomeGift();
    router.push(`/campus/${hall}`);
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-gradient-to-b from-sky-300 via-sky-200 to-emerald-200 p-4">
      <div className="w-full max-w-2xl rounded-3xl bg-white/90 p-6 shadow-2xl backdrop-blur sm:p-8">
        <div className="text-center">
          <div className="text-6xl">🏫</div>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-800">메타버스 학원</h1>
          <p className="mt-2 text-slate-600">
            3D 캠퍼스를 걸어 다니며 <b>영어·파이썬</b>을 배우고, <b>독서실·불멍·OX 퀴즈</b>도 즐겨요.
            <br />
            이름을 안 써도 클릭 한 번으로 바로 구경할 수 있어요!
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              {total > 0 ? `지금 ${total}명 접속 중` : "지금 바로 첫 번째로 입장해 보세요"}
            </span>
            {busiest && counts[busiest] > 0 && (
              <button
                onClick={() => enter(busiest)}
                className="rounded-full bg-amber-100 px-3 py-1 text-amber-900 transition hover:bg-amber-200"
              >
                🔥 북적이는 관: {HALLS[busiest].emoji} {HALLS[busiest].name} ({counts[busiest]}명) →
              </button>
            )}
          </div>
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
          <ul className="mt-4 grid grid-cols-2 gap-2 text-center text-[11px] leading-tight text-slate-600 sm:grid-cols-4 sm:text-xs">
            <li className="rounded-xl bg-sky-50 p-2"><div className="text-xl">📚</div>강의·퀴즈<br />수료증 받기</li>
            <li className="rounded-xl bg-amber-50 p-2"><div className="text-xl">📖</div>3D 독서실<br />뽀모도로 집중</li>
            <li className="rounded-xl bg-rose-50 p-2"><div className="text-xl">🔥</div>불멍·OX퀴즈<br />광장 방명록</li>
            <li className="rounded-xl bg-emerald-50 p-2"><div className="text-xl">✈️</div>세계 명소 114곳<br />내 공부방 꾸미기</li>
          </ul>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <label className="block text-sm font-semibold text-slate-700">
              닉네임 <span className="font-normal text-slate-400">(비워 두면 게스트로 바로 입장)</span>
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && enter(invitedHall ?? busiest ?? lastHall ?? "conversation")}
              maxLength={12}
              placeholder="예: 김민지 (생략 가능)"
              className="mt-1 w-full rounded-xl border-2 border-slate-200 px-4 py-2.5 text-base outline-none focus:border-sky-400"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700">캐릭터 색</label>
            <div className="mt-1.5 flex gap-2">
              {Array.from(new Set([...FREE_COLORS, savedColor])).map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`h-10 w-10 rounded-full border-4 shadow ${color === c ? "border-slate-800" : "border-white"}`}
                  style={{ background: c }}
                  aria-label="색상 선택"
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <div className="text-sm font-semibold text-slate-700">어느 관으로 바로 들어갈까요?</div>
          <button
            onClick={() => enter(invitedHall ?? busiest ?? lastHall ?? "conversation")}
            className="rounded-full bg-slate-900 px-4 py-1.5 text-xs font-bold text-white shadow hover:bg-slate-700"
          >
            ⚡ 원클릭 바로 입장
          </button>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {HALL_LIST.map((h) => {
            const n = counts[h.id] ?? 0;
            const hot = busiest === h.id && n > 0;
            return (
              <button
                key={h.id}
                onClick={() => enter(h.id)}
                className={`relative rounded-2xl bg-gradient-to-br ${h.card} p-4 ${invitedHall === h.id ? "ring-4 ring-amber-400" : hot ? "ring-2 ring-white" : ""} text-left text-white shadow-lg transition hover:scale-[1.03]`}
              >
                <div className="flex items-start justify-between">
                  <div className="text-3xl">{h.emoji}</div>
                  {n > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/30 px-2 py-0.5 text-[11px] font-bold backdrop-blur">
                      {hot ? "🔥" : "🟢"} {n}명
                    </span>
                  )}
                </div>
                <div className="mt-1 text-xl font-extrabold">
                  {h.name}{" "}
                  {invitedHall === h.id ? (
                    <span className="align-middle text-xs font-semibold">· 초대</span>
                  ) : (
                    lastHall === h.id && <span className="align-middle text-xs font-semibold">· 최근</span>
                  )}
                </div>
                <div className="mt-1 text-xs leading-snug text-white/90">{h.tagline}</div>
                <div className="mt-2 text-sm font-bold">입장 →</div>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-center text-xs text-slate-500">회원가입 없이 무료 · WebGL2/WebGPU &amp; WASM 가속 지원 · 기기에 자동 저장</p>
        <div className="mt-3 text-center">
          <AccountButton className="rounded-full bg-sky-100 px-4 py-2 text-sm font-bold text-sky-800 hover:bg-sky-200" />
        </div>
        <InstallButton />
      </div>
      <AccountSync />
      {accountOpen && <AccountPanel />}
    </main>
  );
}
