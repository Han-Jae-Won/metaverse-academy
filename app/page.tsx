"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Check, ChevronRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { FREE_COLORS } from "@/lib/shop";
import { HALL_LIST, HALLS, hallCourseIds, hallOfCourse, type HallId } from "@/lib/halls";
import { WELCOME_GIFT, claimWelcomeGift, readInvite, rememberInviter, useShare } from "@/lib/share";
import { EntranceSearch } from "@/components/ui/EntranceSearch";
import { HALL_GRID, HallCard } from "@/components/ui/HallCard";
import { InstallButton } from "@/components/ui/InstallButton";
import { AccountButton, AccountPanel, AccountSync } from "@/components/ui/AccountPanel";
import { useLobbyCounts } from "@/lib/lobby";
import { useAccount } from "@/lib/account/client";
import { useArrival, type Arrival } from "@/lib/arrival";
import { loadContent, useContent } from "@/lib/content-client";
import { nextLesson } from "@/lib/today";

// Newcomers get the two big buttons only, so they never download this.
const TodayCard = dynamic(() => import("@/components/ui/TodayCard").then((m) => m.TodayCard), {
  ssr: false,
  loading: () => <div className="min-h-20 rounded-2xl bg-white/20" />,
});

const ProgressStrip = dynamic(() => import("@/components/ui/ProgressStrip").then((m) => m.ProgressStrip), {
  ssr: false,
  loading: () => <div className="mt-3 min-h-[5.5rem] rounded-2xl bg-white/15" />,
});
const RoadmapPanel = dynamic(() => import("@/components/ui/RoadmapPanel").then((m) => m.RoadmapPanel), { ssr: false });

const SUBJECTS = [
  { hall: "conversation", label: "영어 배우기" },
  { hall: "coding", label: "파이썬 배우기" },
] as const;
const OTHER_HALLS = HALL_LIST.filter((h) => !h.courseId);

export default function Home() {
  const router = useRouter();
  const savedColor = useStore((s) => s.bodyColor);
  const setProfile = useStore((s) => s.setProfile);
  const ensureGuestName = useStore((s) => s.ensureGuestName);
  const [name, setName] = useState("");
  const [color, setColor] = useState(FREE_COLORS[0]);
  const [returning, setReturning] = useState(false);
  const [invitedHall, setInvitedHall] = useState<HallId | null>(null);
  const invitedBy = useShare((s) => (s.welcomed ? null : s.invitedBy));
  const { counts, total, busiest } = useLobbyCounts();
  const accountOpen = useStore((s) => s.panel === "account");
  const roadmapOpen = useStore((s) => s.panel === "roadmap");
  const loggedIn = useAccount((s) => !!s.accountId);
  const storedName = useStore((s) => s.name);

  // Loading an account brings its nickname and colour along.
  useEffect(() => {
    if (storedName) setName(storedName);
    setColor(savedColor);
  }, [storedName, savedColor]);

  useEffect(() => void loadContent(), []);

  useEffect(() => {
    const load = () => {
      const s = useStore.getState();
      if (s.name) {
        setName(s.name);
        setReturning(true);
      }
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
  const enter = (hall: HallId, arrival: Arrival | null = null) => {
    useArrival.setState({ waiting: arrival, guided: !!arrival, start: null });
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

  const courses = useContent((s) => s.content.courses);
  const completed = useStore((s) => s.completedLessons);
  // before the save has loaded, show what the server drew: lesson one
  const next = (hall: HallId) => nextLesson(courses, hallCourseIds(HALLS[hall]), returning ? completed : {});
  const learn = (hall: HallId) => enter(hall, { kind: "course", start: next(hall) });
  // a lesson or exam opens in its own hall; monsters, treasure and landmarks are in every hall
  const goToday = (a: Arrival) => {
    const id = a.kind === "exam" ? a.courseId : a.kind === "course" ? a.start?.courseId : undefined;
    enter(id ? hallOfCourse(id).id : (lastHall ?? "conversation"), a);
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

          <div className="mt-14 max-w-md sm:mt-20 short:mt-3">
            <h1 className="break-keep text-[38px] font-extrabold leading-[1.15] tracking-tight sm:text-5xl short:text-3xl">걸어 다니며 배우는
              <br />
              3D 캠퍼스
            </h1>
            <p className="mt-3 break-keep text-[15px] leading-relaxed text-white/90 sm:text-lg short:mt-1">
              영어와 파이썬을 배우고 게임과 여행도 즐겨요.
            </p>

            {invitedBy && (
              <div className="mt-5 rounded-2xl bg-amber-300 px-4 py-3 text-sm font-medium text-ink">
                <p>
                  <b>{invitedBy}</b>님이 {invitedHall ? `${HALLS[invitedHall].name}에서 ` : ""}기다리고 있어요. 처음 입장하면 코인 {WELCOME_GIFT}개를 드려요.
                </p>
                {invitedHall && (
                  <button onClick={() => enter(invitedHall)} className="mt-2 h-11 w-full rounded-xl bg-ink font-semibold text-white">
                    {HALLS[invitedHall].name}으로 가기
                  </button>
                )}
              </div>
            )}

            <div className="mt-9 short:mt-3">
              {returning ? (
                <>
                  <TodayCard onGo={goToday} />
                  <ProgressStrip />
                </>
              ) : (
                <h2 className="sr-only">첫 강의를 골라 보세요</h2>
              )}
              <div className={`grid grid-cols-2 gap-3 ${returning ? "mt-3" : ""}`}>
                {SUBJECTS.map(({ hall, label }) => {
                  const lesson = next(hall)?.lesson;
                  const count = counts[hall] ?? 0;
                  return (
                    <button
                      key={hall}
                      onClick={() => learn(hall)}
                      data-learn={hall}
                      className="flex min-h-32 flex-col justify-end rounded-2xl p-3.5 text-left shadow-lg sm:p-4 short:min-h-24 transition hover:brightness-110"
                      style={{ background: HALLS[hall].accent }}
                    >
                      <span className="mb-auto flex w-full items-center justify-between text-xs font-semibold">
                        {count > 0 && `지금 ${count}명`}
                        <ChevronRight size={22} className="-mr-1 ml-auto shrink-0" aria-hidden />
                      </span>
                      <span className="break-keep text-lg font-bold leading-tight tracking-tight sm:text-2xl">{label}</span>
                      <span className="mt-1 line-clamp-2 break-keep text-sm leading-snug">{lesson ? lesson.title : "모든 강의를 들었어요"}</span>
                    </button>
                  );
                })}
              </div>
              <EntranceSearch onGo={goToday} />
            </div>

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
                  className="min-w-0 flex-1 rounded-xl bg-transparent px-3 text-base text-ink outline-none placeholder:text-slate-500"
                />
                <button className="h-11 shrink-0 rounded-xl bg-ink/10 px-4 font-semibold text-ink transition hover:bg-ink/15">그냥 둘러보기</button>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="whitespace-nowrap text-sm font-medium text-white/85">캐릭터 색</span>
                {Array.from(new Set([...FREE_COLORS, savedColor])).map((c, i) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition pointer-coarse:h-11 pointer-coarse:w-11 ${color === c ? "border-4 border-white text-ink" : ""}`}
                    style={{ background: c }}
                    aria-label={`캐릭터 색 ${i + 1}`}
                    aria-pressed={color === c}
                  >
                    {color === c && <Check size={18} strokeWidth={3.5} aria-hidden />}
                  </button>
                ))}
              </div>
            </form>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-10 pt-7 sm:px-8 sm:pt-10">
        <h2 className="text-lg font-bold tracking-tight">쉬어 가거나 둘러볼 곳</h2>
        <div className={`mt-3 lg:grid-cols-3 ${HALL_GRID}`}>
          {OTHER_HALLS.map((h) => (
            <HallCard
              key={h.id}
              hall={h}
              count={counts[h.id] ?? 0}
              highlight={invitedHall === h.id}
              badge={lastHall === h.id && returning ? "최근" : undefined}
              onClick={() => enter(h.id)}
            />
          ))}
        </div>
        <p className="mt-6 break-keep text-center text-sm text-slate-600">회원가입 없이 무료예요. {loggedIn ? "진도와 코인은 학습 코드에 저장돼요." : "진도와 코인은 이 기기에 저장돼요."}</p>
        <InstallButton />
      </section>
      <AccountSync />
      {accountOpen && <AccountPanel />}
      {roadmapOpen && <RoadmapPanel onEnter={enter} />}
    </main>
  );
}
