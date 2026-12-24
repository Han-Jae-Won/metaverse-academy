/** Trims text that other visitors will see and hides swear words. */
const BAD_WORDS = ["시발", "씨발", "병신", "fuck", "shit", "개새", "좆"];

export function clean(s: string, maxLen: number) {
  let out = s.trim().slice(0, maxLen);
  for (const w of BAD_WORDS) out = out.replace(new RegExp(w, "gi"), "♡".repeat(w.length));
  return out;
}
