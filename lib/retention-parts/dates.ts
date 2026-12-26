/** Local calendar day, e.g. "2026-12-15". A new day starts at local midnight. */
export function today(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function yesterday() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return today(d);
}

/** "3시간 12분" until local midnight. */
export function untilMidnight() {
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  const mins = Math.max(1, Math.ceil((next.getTime() - now.getTime()) / 60000));
  const h = Math.floor(mins / 60);
  return h ? `${h}시간 ${mins % 60}분` : `${mins}분`;
}
