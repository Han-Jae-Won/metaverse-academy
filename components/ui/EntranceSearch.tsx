"use client";

import { useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import type { Arrival } from "@/lib/arrival";
import { courseList, useContent } from "@/lib/content-client";
import { find, type Findable } from "@/lib/find";
import type { Landmark } from "@/lib/landmarks";
import { useStore } from "@/lib/store";

type Hit = Findable & { key: string; icon: string; detail: string; done: boolean; arrival: Arrival };
const SHOWN = 8;

/** Entrance page: type the name of a lesson or a landmark, pick it, and arrive right there. */
export function EntranceSearch({ onGo }: { onGo: (a: Arrival) => void }) {
  const [q, setQ] = useState("");
  // the landmarks are a heavy file, so it is fetched when someone starts to search
  const [landmarks, setLandmarks] = useState<Landmark[] | "loading" | "failed" | null>(null);
  const content = useContent((s) => s.content);
  const completed = useStore((s) => s.completedLessons);
  const stamps = useStore((s) => s.stamps);

  const load = () => {
    if (landmarks && landmarks !== "failed") return;
    setLandmarks("loading");
    import("@/lib/landmarks").then((m) => setLandmarks(m.LANDMARKS), () => setLandmarks("failed"));
  };

  const query = q.trim();
  const places = Array.isArray(landmarks) ? landmarks : [];
  const hits = query
    ? find<Hit>(query, [
        ...courseList(content).flatMap((c) =>
          c.lessons.map((lesson) => ({
            key: lesson.id,
            name: lesson.title,
            also: c.title,
            icon: c.emoji,
            detail: `${c.title} 강의`,
            done: !!completed[lesson.id],
            arrival: { kind: "course", start: { courseId: c.id, lesson } } as Arrival,
          })),
        ),
        ...places.map((l) => ({
          key: l.id,
          name: l.name,
          also: l.city,
          icon: l.emoji,
          detail: `${l.city} 명소`,
          done: stamps.includes(l.id),
          arrival: { kind: "landmark", id: l.id } as Arrival,
        })),
      ])
    : [];

  return (
    <form
      role="search"
      className="mt-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (hits[0]) onGo(hits[0].arrival);
      }}
    >
      <label className="flex min-h-12 items-center gap-2 rounded-2xl bg-white px-4 text-ink focus-within:ring-4 focus-within:ring-white/50">
        <Search size={20} className="shrink-0 text-slate-500" aria-hidden />
        <input
          type="search"
          value={q}
          onFocus={load}
          onChange={(e) => {
            load();
            setQ(e.target.value);
          }}
          enterKeyHint="go"
          autoComplete="off"
          aria-label="강의나 명소 찾기"
          placeholder="강의나 명소 찾기 (예: 조건문, 파리)"
          className="min-w-0 flex-1 bg-transparent text-base !outline-none placeholder:text-slate-500"
        />
      </label>
      {query && (
        <div className="mt-2 overflow-hidden rounded-2xl bg-white text-ink shadow-lg">
          <ul>
            {hits.slice(0, SHOWN).map((h) => (
              <li key={h.key} className="border-b border-slate-100 last:border-0">
                <button type="button" onClick={() => onGo(h.arrival)} data-find={h.key} className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left hover:bg-slate-50">
                  <span className="text-2xl" aria-hidden>
                    {h.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block break-keep font-semibold leading-snug">{h.name}</span>
                    <span className="block text-sm text-slate-600">
                      {h.detail}
                      {h.done && (h.arrival.kind === "landmark" ? " · 도장 받음" : " · 들었어요")}
                    </span>
                  </span>
                  <ChevronRight size={20} className="shrink-0 text-accent" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          {(hits.length === 0 || hits.length > SHOWN || landmarks === "failed") && (
            <p role="status" className="break-keep px-4 py-3 text-sm text-slate-600">
              {landmarks === "failed"
                ? "명소 목록을 불러오지 못했어요. 인터넷 연결을 확인해 주세요."
                : landmarks === "loading"
                  ? "찾고 있어요…"
                  : hits.length
                    ? `${hits.length - SHOWN}개가 더 있어요. 이름을 조금 더 써 보세요.`
                    : "찾는 이름이 없어요. 강의 제목이나 명소, 나라 이름으로 찾아보세요."}
            </p>
          )}
        </div>
      )}
    </form>
  );
}
