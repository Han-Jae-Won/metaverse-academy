"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import {
  ACHIEVEMENTS,
  ATTENDANCE_REWARDS,
  MISSION_BONUS,
  MISSION_REWARD,
  installTracking,
  levelOf,
  levelUpReward,
  pendingCount,
  titleOf,
  today,
  todaysMissions,
  untilMidnight,
  useRetention,
  xpForLevel,
} from "@/lib/retention";
import { useArrival } from "@/lib/arrival";
import { CalendarCheck } from "lucide-react";
import { Button, Modal, ProgressBar } from "./Modal";
import { LearnStreak, StreakBanner, useLearnStreak } from "./LearnStreak";

type Tab = "attend" | "missions" | "badges";

/** "오늘의 할 일": attendance calendar, daily missions, achievements. */
export function DailyPanel() {
  const r = useRetention();
  const s = useStore();
  const [tab, setTab] = useState<Tab>(r.lastCheckIn === today() ? "missions" : "attend");
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 30_000);
    return () => clearInterval(t);
  }, []);

  const checkedToday = r.lastCheckIn === today();
  const missions = todaysMissions(r);
  const allClaimed = missions.length > 0 && missions.every((m) => m.claimed);
  const readyBadges = ACHIEVEMENTS.filter((a) => !r.achClaimed.includes(a.id) && a.value({ r, s }) >= a.goal).length;
  const readyMissions = missions.filter((m) => m.done && !m.claimed).length + (allClaimed && !r.bonusClaimed ? 1 : 0);

  // Streak position this week. If not checked in yet, show where today's stamp will land.
  const continuing = r.lastCheckIn !== null && (checkedToday || isYesterday(r.lastCheckIn));
  const shownStreak = checkedToday ? r.streak : continuing ? r.streak + 1 : 1;
  const weekDay = ((shownStreak - 1) % 7) + 1; // 1..7, today
  const tomorrowReward = ATTENDANCE_REWARDS[shownStreak % 7];

  const tabs: { id: Tab; label: string; dot: number }[] = [
    { id: "attend", label: "📅 출석", dot: checkedToday ? 0 : 1 },
    { id: "missions", label: "🎯 일일 미션", dot: readyMissions },
    { id: "badges", label: "🏅 업적", dot: readyBadges },
  ];

  return (
    <Modal title="🎯 오늘의 할 일" wide>
      <LearnStreak className="mb-4 rounded-2xl bg-orange-50 px-3 py-3 sm:px-4 text-ink" />
      <div className="mb-4 flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`relative min-h-11 whitespace-nowrap rounded-full px-4 py-2 font-semibold transition max-[349px]:px-2.5 max-[349px]:text-[15px] ${tab === t.id ? "bg-ink text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
          >
            {t.label}
            {t.dot > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-xs text-white">{t.dot}</span>
            )}
          </button>
        ))}
      </div>

      {tab === "attend" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-ink p-5 text-white">
            <div className="text-sm font-semibold opacity-90">연속 출석</div>
            <div className="text-3xl font-extrabold">📅 {checkedToday ? r.streak : continuing ? r.streak : 0}일째</div>
            <div className="mt-1 text-sm opacity-90">
              최고 기록 {r.bestStreak}일 · 총 {r.totalDays}일 출석 · 하루라도 빠지면 1일째부터 다시 시작해요
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {ATTENDANCE_REWARDS.map((coins, i) => {
              const day = i + 1;
              const done = day < weekDay || (day === weekDay && checkedToday);
              const isToday = day === weekDay && !checkedToday;
              return (
                <div
                  key={day}
                  className={`flex flex-col items-center rounded-2xl border-2 px-0 py-2 text-center ${
                    done ? "border-emerald-300 bg-emerald-50" : isToday ? "animate-pulse border-amber-400 bg-amber-50" : "border-slate-200 bg-white"
                  } ${day === 7 ? "ring-2 ring-fuchsia-300" : ""}`}
                >
                  <div className="whitespace-nowrap text-xs font-bold text-slate-500">{day}일</div>
                  <div className="text-2xl">{done ? "✅" : day === 7 ? "🎁" : "🪙"}</div>
                  <div className="text-xs font-bold text-amber-800">{coins}</div>
                </div>
              );
            })}
          </div>
          <div className="text-center">
            {checkedToday ? (
              <p className="text-slate-600">
                오늘 출석 완료! 내일 오면 <b className="text-amber-800">🪙 {tomorrowReward}</b> 를 받아요. (다음 출석까지 {untilMidnight()})
              </p>
            ) : (
              <Button className="px-8 py-3 text-lg" onClick={() => useRetention.getState().checkIn()}>
                출석 체크하고 🪙 {ATTENDANCE_REWARDS[weekDay - 1]} 받기
              </Button>
            )}
          </div>
        </div>
      )}

      {tab === "missions" && (
        <div className="space-y-3">
          <p className="text-sm text-slate-500">
            미션은 매일 자정에 바뀌어요 (남은 시간 {untilMidnight()}). 오늘은 모든 학생이 같은 미션을 받아요!
          </p>
          {missions.map((m) => (
            <div key={m.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3">
              <div className="text-3xl">{m.emoji}</div>
              <div className="flex-1">
                <div className="font-bold text-slate-800">{m.text}</div>
                <div className="mt-1 flex items-center gap-2">
                  <ProgressBar value={m.value / m.target} color={m.done ? "bg-emerald-500" : "bg-accent"} />
                  <span className="w-14 text-right text-xs font-semibold text-slate-500">
                    {m.value}/{m.target}
                  </span>
                </div>
              </div>
              {m.claimed ? (
                <span className="w-24 text-center font-bold text-emerald-800">완료 ✓</span>
              ) : (
                <Button className="w-24" disabled={!m.done} onClick={() => useRetention.getState().claimMission(m.id)}>
                  🪙 {MISSION_REWARD}
                </Button>
              )}
            </div>
          ))}
          <div className={`flex items-center gap-3 rounded-2xl p-4 ${allClaimed ? "bg-amber-100" : "bg-slate-100"}`}>
            <div className={`text-4xl ${allClaimed && !r.bonusClaimed ? "animate-bounce" : ""}`}>{r.bonusClaimed ? "📭" : "🎁"}</div>
            <div className="flex-1">
              <div className="font-bold text-slate-800">오늘의 보물상자</div>
              <div className="text-sm text-slate-600">미션 3개를 모두 끝내면 열 수 있어요.</div>
            </div>
            {r.bonusClaimed ? (
              <span className="font-bold text-emerald-800">받음 ✓</span>
            ) : (
              <Button disabled={!allClaimed} onClick={() => useRetention.getState().claimBonus()}>
                열기 🪙 {MISSION_BONUS}
              </Button>
            )}
          </div>
        </div>
      )}

      {tab === "badges" && (
        <div>
          <p className="mb-3 text-sm text-slate-500">
            {r.achClaimed.length} / {ACHIEVEMENTS.length} 획득
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {ACHIEVEMENTS.map((a) => {
              const v = Math.min(a.goal, a.value({ r, s }));
              const claimed = r.achClaimed.includes(a.id);
              const ready = !claimed && v >= a.goal;
              return (
                <div
                  key={a.id}
                  className={`flex items-center gap-3 rounded-2xl border p-3 ${claimed ? "border-amber-300 bg-amber-50" : ready ? "border-emerald-400 bg-emerald-50" : "border-slate-200"}`}
                >
                  <div className={`text-3xl ${claimed || ready ? "" : "opacity-30 grayscale"}`}>{a.emoji}</div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-slate-800">{a.name}</div>
                    <div className="text-xs text-slate-500">{a.desc}</div>
                    {!claimed && !ready && (
                      <div className="mt-1 flex items-center gap-2">
                        <ProgressBar value={v / a.goal} color="bg-slate-400" />
                        <span className="text-xs text-slate-600">
                          {v}/{a.goal}
                        </span>
                      </div>
                    )}
                  </div>
                  {claimed ? (
                    <span className="text-sm font-bold text-amber-800">획득!</span>
                  ) : (
                    <Button disabled={!ready} onClick={() => useRetention.getState().claimAchievement(a.id)} className="text-sm">
                      🪙 {a.reward}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Modal>
  );
}

function isYesterday(day: string) {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return day === today(d);
}

/** Level card shown in the HUD's top-left box. */
export function LevelBadge() {
  const xp = useRetention((r) => r.xp);
  const { streak } = useLearnStreak();
  const lv = levelOf(xp);
  const t = titleOf(lv);
  const lo = xpForLevel(lv);
  const hi = xpForLevel(lv + 1);
  return (
    <div className="mb-2">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-slate-700">
          Lv.{lv} {t.emoji} {t.title}
        </span>
        {streak > 0 && <span className="text-orange-700">🔥 {streak}일 학습</span>}
      </div>
      <div className="mt-1 flex items-center gap-1.5">
        <ProgressBar value={(xp - lo) / (hi - lo)} color="bg-ink" />
        <span className="whitespace-nowrap text-[11px] font-semibold text-slate-600">
          {xp - lo}/{hi - lo}
        </span>
      </div>
    </div>
  );
}

/** HUD button with a red dot for rewards waiting to be picked up. */
export function DailyButton() {
  const r = useRetention();
  const s = useStore();
  const n = pendingCount(r, s);
  return (
    <button
      onClick={() => s.setPanel("daily")}
      className="hud-btn"
      aria-label="오늘의 할 일"
    >
      <CalendarCheck />
      <span className="hidden lg:inline">오늘의 할 일</span>
      {n > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-xs font-bold text-white max-lg:absolute max-lg:right-0 max-lg:top-0">{n}</span>
      )}
    </button>
  );
}

/** Tracking + first-visit-of-the-day popup + level-up banner. Mount once in the HUD. */
export function RetentionLayer() {
  const levelUp = useRetention((r) => r.levelUp);

  useEffect(() => {
    const stop = installTracking();
    // First visit today: open the attendance tab automatically.
    const open = () => {
      if (useRetention.getState().lastCheckIn !== today() && !useStore.getState().panel) useStore.getState().setPanel("daily");
    };
    let t: ReturnType<typeof setTimeout> | undefined;
    let unsub = () => {};
    if (useArrival.getState().guided) {
      // They came for one thing picked at the entrance: wait until that window closes.
      unsub = useStore.subscribe((s, prev) => {
        if (s.panel || !prev.panel) return;
        unsub();
        t = setTimeout(open, 1200);
      });
    } else t = setTimeout(open, 1200);
    return () => {
      unsub();
      clearTimeout(t);
      stop();
    };
  }, []);

  useEffect(() => {
    if (!levelUp) return;
    const t = setTimeout(() => useRetention.getState().clearLevelUp(), 3200);
    return () => clearTimeout(t);
  }, [levelUp]);

  if (!levelUp) return <StreakBanner />;
  const t = titleOf(levelUp);
  const newTitle = t.from === levelUp;
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center">
      <div className="glass-dark rise rounded-3xl px-10 py-7 text-center">
        <div className="text-5xl">🎉</div>
        <div className="mt-1 text-3xl font-extrabold">레벨 업! Lv.{levelUp}</div>
        <div className="mt-1 font-semibold">
          {newTitle ? `새 칭호: ${t.emoji} ${t.title}` : `${t.emoji} ${t.title}`} · 보상 🪙 {levelUpReward(levelUp)}
        </div>
      </div>
    </div>
  );
}
