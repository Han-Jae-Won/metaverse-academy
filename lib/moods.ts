/** The weather in your heart, one a day. Kept on this device only, like the gratitude journal. */
export const MOODS = [
  { id: "sun", emoji: "☀️", name: "맑음", line: "맑은 마음이네요. 이 느낌을 기억해 두세요." },
  { id: "fair", emoji: "⛅", name: "구름 조금", line: "잔잔한 하루네요. 그것도 참 좋아요." },
  { id: "cloud", emoji: "☁️", name: "흐림", line: "흐린 날도 있어요. 구름은 지나가요." },
  { id: "rain", emoji: "🌧️", name: "비", line: "비 오는 마음을 알아차려 줘서 고마워요. 오늘은 나에게 다정하게 대해 주세요." },
  { id: "storm", emoji: "⛈️", name: "천둥", line: "많이 힘든 날이네요. 혼자 견디지 않아도 돼요." },
] as const;
export type MoodId = (typeof MOODS)[number]["id"];
/** Day (YYYY-MM-DD) to weather. */
export type Moods = Record<string, MoodId>;
export const moodOf = (id: MoodId | undefined) => MOODS.find((m) => m.id === id);

/** Only the last year or so is kept. */
const KEEP = 400;
export function withMood(moods: Moods, day: string, id: MoodId): Moods {
  const all = Object.entries({ ...moods, [day]: id }).sort(([a], [b]) => (a < b ? -1 : 1));
  return Object.fromEntries(all.slice(-KEEP));
}

/** The last three days written down, all within a week, were rain or thunder; or today is thunder. Then we say who to talk to. */
export function heavyLately(moods: Moods, today: string) {
  if (moods[today] === "storm") return true;
  const from = Date.parse(today) - 6 * 86_400_000;
  const last = Object.keys(moods).filter((d) => d <= today && Date.parse(d) >= from).sort().slice(-3);
  return last.length === 3 && last.every((d) => moods[d] === "rain" || moods[d] === "storm");
}

/** Days of a month in rows of seven from Sunday, with null before the first and after the last. `month` is 1 to 12. */
export function monthGrid(year: number, month: number): (string | null)[] {
  const lead = new Date(year, month - 1, 1).getDay();
  const count = new Date(year, month, 0).getDate();
  const cells = [...Array<null>(lead).fill(null), ...Array.from({ length: count }, (_, i) => `${year}-${String(month).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`)];
  return [...cells, ...Array<null>((7 - (cells.length % 7)) % 7).fill(null)];
}
