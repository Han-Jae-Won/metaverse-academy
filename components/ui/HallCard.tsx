import Image from "next/image";
import type { Hall } from "@/lib/halls";

/** A hall as a picture of its own campus. Used on the entrance page and at the portal. */
export function HallCard({ hall, count = 0, badge, highlight, large, small, onClick }: { hall: Hall; count?: number; badge?: string; highlight?: boolean; large?: boolean; small?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`group relative isolate flex w-full flex-col justify-end overflow-hidden rounded-2xl text-left text-white shadow-md transition hover:shadow-xl ${
        large ? "aspect-[16/10] sm:aspect-auto sm:h-full" : small ? "h-24 sm:h-32" : "aspect-[4/3]"
      } ${highlight ? "ring-4 ring-amber-400" : ""}`}
    >
      <Image
        src={`/scenes/${hall.id}.jpg`}
        alt=""
        fill
        sizes={large ? "(min-width: 640px) 50vw, 50vw" : "(min-width: 640px) 25vw, 50vw"}
        className="-z-10 object-cover transition duration-500 group-hover:scale-105"
      />
      <span className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/95 via-ink/45 via-45% to-transparent" />
      {(badge || count > 0) && (
        <span className="absolute left-3 top-3 flex gap-1.5 text-xs font-semibold">
          {badge && <span className="rounded-full bg-white px-2.5 py-1 text-ink">{badge}</span>}
          {count > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/75 px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> {count}명
            </span>
          )}
        </span>
      )}
      <span className={`block ${small ? "p-2.5 sm:p-3" : "p-3.5 sm:p-4"}`}>
        <span className={`block font-bold tracking-tight ${large ? "text-xl sm:text-3xl" : small ? "text-[15px] sm:text-base" : "text-lg"}`}>{hall.name}</span>
        {!small && <span className={`mt-0.5 block break-keep leading-snug text-white/85 ${large ? "text-[13px] sm:text-base" : "text-[13px]"}`}>{hall.tagline}</span>}
      </span>
    </button>
  );
}
