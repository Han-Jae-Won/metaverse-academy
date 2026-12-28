import Image from "next/image";
import type { Hall } from "@/lib/halls";

/** Lists of halls: one column on phones, so every name starts on the same line. */
export const HALL_GRID = "grid gap-2.5 sm:grid-cols-2";

/** One hall in a list. Every list uses this one shape: picture, name, one short line. */
export function HallCard({ hall, count = 0, badge, highlight, onClick }: { hall: Hall; count?: number; badge?: string; highlight?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      data-hall={hall.id}
      className={`flex min-h-20 w-full items-center gap-3.5 rounded-2xl border bg-white p-2.5 pr-3.5 text-left text-ink transition hover:border-slate-400 ${highlight ? "border-amber-500 ring-2 ring-amber-500" : "border-slate-200"}`}
    >
      <span className="relative h-15 w-20 shrink-0 overflow-hidden rounded-xl">
        <Image src={`/scenes/${hall.id}.jpg`} alt="" fill sizes="80px" className="object-cover" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-bold leading-snug tracking-tight">{hall.name}</span>
        <span className="mt-0.5 block break-keep text-sm leading-snug text-slate-600">{hall.brief}</span>
      </span>
      {(badge || count > 0) && (
        <span className="flex shrink-0 flex-col items-end gap-1 text-xs font-semibold">
          {badge && <span className="rounded-full bg-ink px-2 py-0.5 text-white">{badge}</span>}
          {count > 0 && (
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" /> {count}명
            </span>
          )}
        </span>
      )}
    </button>
  );
}
