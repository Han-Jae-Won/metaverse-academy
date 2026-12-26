/** XP comes from every coin you earn (buying things doesn't take XP away). */
export function xpForLevel(level: number) {
  // total XP needed to reach `level` (level 1 = 0)
  return 25 * (level - 1) * level;
}

export function levelOf(xp: number) {
  let lv = 1;
  while (xp >= xpForLevel(lv + 1)) lv++;
  return lv;
}

export const TITLES: { from: number; title: string; emoji: string }[] = [
  { from: 1, title: "새싹 학생", emoji: "🌱" },
  { from: 3, title: "열공 학생", emoji: "📚" },
  { from: 5, title: "우등생", emoji: "⭐" },
  { from: 8, title: "장학생", emoji: "🏅" },
  { from: 12, title: "학원 박사", emoji: "🎓" },
  { from: 16, title: "전설의 학생", emoji: "👑" },
];

export function titleOf(level: number) {
  return [...TITLES].reverse().find((t) => level >= t.from)!;
}

export const levelUpReward = (level: number) => level * 10;
