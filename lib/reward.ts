/**
 * Shared daily-cap check and payout helper for lessons, quizzes, games, and attendance.
 * Reward amounts and saved logs stay with each feature; only the cap check and payout call live here.
 */
export type DailyCapState = { date: string; count: number };

export function canPayToday(paid: DailyCapState | undefined, today: string, cap: number): boolean {
  const count = paid?.date === today ? paid.count : 0;
  return count < cap;
}

export function nextDailyPaid(paid: DailyCapState | undefined, today: string): DailyCapState {
  const count = paid?.date === today ? paid.count : 0;
  return { date: today, count: count + 1 };
}

export function payoutWithDailyCap({
  paid,
  today,
  cap,
  amount,
  reason,
  pay,
}: {
  paid: DailyCapState | undefined;
  today: string;
  cap: number;
  amount: number;
  reason: string;
  pay: (coins: number, reason: string) => void;
}): { rewarded: boolean; paid: DailyCapState } {
  if (amount <= 0 || !canPayToday(paid, today, cap)) {
    return { rewarded: false, paid: paid ?? { date: today, count: 0 } };
  }
  pay(amount, reason);
  return { rewarded: true, paid: nextDailyPaid(paid, today) };
}
