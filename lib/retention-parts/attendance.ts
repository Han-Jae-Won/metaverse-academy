/** Coins for day 1..7 of a streak week. Day 7 is the big one; then it repeats. */
export const ATTENDANCE_REWARDS = [10, 15, 20, 25, 30, 40, 100];
export const attendanceReward = (streak: number) => ATTENDANCE_REWARDS[(streak - 1) % 7];
