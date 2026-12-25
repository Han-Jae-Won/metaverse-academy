"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { FREE_COLORS } from "@/lib/shop";
import { HALL_LIST, HALLS, type HallId } from "@/lib/halls";
import { WELCOME_GIFT, claimWelcomeGift, readInvite, rememberInviter, useShare } from "@/lib/share";
import { HallCard } from "@/components/ui/HallCard";
import { InstallButton } from "@/components/ui/InstallButton";
import { AccountButton, AccountPanel, AccountSync } from "@/components/ui/AccountPanel";
import { useLobbyCounts } from "@/lib/lobby";
import { useAccount } from "@/lib/account/client";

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
  const loggedIn = useAccount((s) => !!s.accountId);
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

  const quickHall = invitedHall ?? busiest ?? lastHall ?? "conversation";

  return (
    <main className="min-h-dvh bg-[#eef2f0] text-ink">
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <Image src="/scenes/hero.jpg" alt="노을 진 3D 캠퍼스 광장" fill priority sizes="100vw" className="-z-10 object-cover object-[62%_40%]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/95 via-ink/55 to-ink/20 sm:bg-gradient-to-r sm:from-ink/90 sm:via-ink/55 sm:to-transparent" />
        <div className="mx-auto flex max-w-6xl flex-col px-5 pb-8 pt-6 sm:px-8 sm:pb-20">
          <div className="flex items-center justify-between text-sm">
            <span className="text-base font-bold tracking-tight">메타버스 학원</span>
            <div className="flex items-center gap-4">
              {total > 0 && (
                <span className="inline-flex items-center gap-2 font-semibold">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" /> 지금 {total}명 접속 중
                </span>
              )}
              <AccountButton className="min-h-11 rounded-full bg-white/15 px-4 font-semibold backdrop-blur transition hover:bg-white/25" />
            </div>
          </div>

          <div className="mt-24 max-w-md sm:mt-20 short:mt-3">
            <h1 className="break-keep text-[34px] font-bold leading-[1.18] tracking-tight sm:text-5xl short:text-3xl">걸어 다니며 배우는
              <br />
              3D 캠퍼스
            </h1>
            <p className="mt-3 break-keep leading-relaxed text-white/85 sm:text-lg">
              영어와 파이썬 강의를 듣고 수료증을 받아요. 쉬는 시간엔 게임을 하고 세계 명소로 떠나요.
            </p>

            {invitedBy && (
              <p className="mt-5 rounded-xl bg-amber-300 px-4 py-3 text-sm font-medium text-ink">
                <b>{invitedBy}</b>님이 {invitedHall ? `${HALLS[invitedHall].name}에서 ` : ""}기다리고 있어요. 처음 입장하면 코인 {WELCOME_GIFT}개를 드려요.
              </p>
            )}

            <form
              className="mt-6"
              onSubmit={(e) => {
                e.preventDefault();
                enter(quickHall);
              }}
            >
              <div className="flex gap-2 rounded-2xl bg-white p-1.5">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={12}
                  aria-label="닉네임"
                  placeholder="닉네임 (비워도 돼요)"
                  className="min-w-0 flex-1 rounded-xl bg-transparent px-3.5 text-base text-ink outline-none placeholder:text-slate-500"
                />
                <button className="h-12 shrink-0 rounded-xl bg-accent px-6 font-semibold text-white transition hover:brightness-110">입장하기</button>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <span className="text-sm font-medium text-white/85">캐릭터 색</span>
                {Array.from(new Set([...FREE_COLORS, savedColor])).map((c, i) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`h-9 w-9 rounded-full border-2 transition pointer-coarse:h-11 pointer-coarse:w-11 ${color === c ? "border-white ring-2 ring-white/50" : "border-transparent"}`}
                    style={{ background: c }}
                    aria-label={`캐릭터 색 ${i + 1}`}
                    aria-pressed={color === c}
                  />
                ))}
              </div>
            </form>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-10 pt-7 sm:px-8 sm:pt-10">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">어느 관부터 가 볼까요?</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {HALL_LIST.map((h, i) => (
            <div key={h.id} className={i === 0 ? "col-span-2 sm:row-span-2" : ""}>
              <HallCard
                hall={h}
                large={i === 0}
                count={counts[h.id] ?? 0}
                highlight={invitedHall === h.id}
                badge={invitedHall === h.id ? "초대받은 곳" : lastHall === h.id && !newcomer ? "최근" : undefined}
                onClick={() => enter(h.id)}
              />
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-slate-600">회원가입 없이 무료예요. {loggedIn ? "진도와 코인은 학습 코드에 저장돼요." : "진도와 코인은 이 기기에 저장돼요."}</p>
        <InstallButton />
      </section>
      <AccountSync />
      {accountOpen && <AccountPanel />}
    </main>
  );
}
