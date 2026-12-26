"use client";

import { useState } from "react";
import { Check, GraduationCap } from "lucide-react";
import { goToHall, useArrival, type Arrival } from "@/lib/arrival";
import { useContent } from "@/lib/content-client";
import { hallOfCourse, type HallId } from "@/lib/halls";
import { stopKey, type Stop } from "@/lib/roadmap";
import { useStore } from "@/lib/store";
import { Button, Modal } from "./Modal";
import { useRoadmap } from "./useRoadmap";

/** Inside a hall: open it here if it is taught here, otherwise walk over. */
function goFromCampus(hall: HallId, arrival: Arrival) {
  const s = useStore.getState();
  if (hall !== s.hallId) return goToHall(hall, arrival);
  if (arrival.kind === "course") useArrival.setState({ start: arrival.start });
  s.setPanel(arrival.kind === "course" ? "course" : "hall");
}

/** "진도 지도": every lesson and exam at a glance, with the next one picked out. */
export function RoadmapPanel({ onEnter = goFromCampus }: { onEnter?: (hall: HallId, arrival: Arrival) => void }) {
  const content = useContent((s) => s.content);
  const certs = useStore((s) => s.certificates);
  const [picked, setPicked] = useState<string | null>(null);

  const { roads, next } = useRoadmap();
  const nextKey = next && stopKey(next);
  const shown = roads.flatMap((r) => r.stops).find((s) => stopKey(s) === picked) ?? next;

  const nameOf = (s: Stop) => (s.kind === "lesson" ? s.lesson.title : `${content.courses[s.courseId].title} 기말 시험`);
  const locked = shown?.kind === "exam" && !shown.open;
  const go = (s: Stop) => onEnter(hallOfCourse(s.courseId).id, s.kind === "lesson" ? { kind: "course", start: { courseId: s.courseId, lesson: s.lesson } } : { kind: "exam", courseId: s.courseId });

  return (
    <Modal title="진도 지도" wide>
      {shown ? (
        <div className="sticky top-0 z-10 -mt-1 flex items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-lg">
          <div className="min-w-0 break-keep">
            <div className="text-sm opacity-85">
              {stopKey(shown) === nextKey ? "다음에 갈 곳" : shown.done ? "마친 곳" : "고른 곳"} · {hallOfCourse(shown.courseId).name}
            </div>
            <div className="text-lg font-bold leading-snug">{nameOf(shown)}</div>
            {locked && <div className="text-sm opacity-85">이 과정의 강의를 모두 마치면 볼 수 있어요</div>}
          </div>
          {!locked && (
            <Button className="shrink-0 !bg-white !text-ink" onClick={() => go(shown)}>
              {shown.done ? "다시 가기" : "가기"}
            </Button>
          )}
        </div>
      ) : (
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-900">모든 과정을 수료했어요. 동그라미를 누르면 다시 들을 수 있어요.</p>
      )}

      <div className="mt-5 space-y-6">
        {roads.map(({ course, stops, lessonsDone }) => {
          const color = hallOfCourse(course.id).accent;
          return (
            <section key={course.id}>
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <h3 className="font-bold text-ink">{course.title}</h3>
                <span className="shrink-0 text-sm font-semibold text-slate-600">{certs[course.id] ? "수료" : `${lessonsDone} / ${course.lessons.length}강`}</span>
              </div>
              <ol className="grid grid-cols-5 gap-y-5 sm:grid-cols-9">
                {stops.map((s, i) => {
                  const key = stopKey(s);
                  const isNext = key === nextKey;
                  return (
                    <li key={key} className="relative flex flex-col items-center">
                      {i < stops.length - 1 && (
                        <span aria-hidden className={`absolute left-1/2 top-6 h-1 w-full ${i % 5 === 4 ? "max-sm:hidden" : ""}`} style={{ background: s.done ? color : "#e2e8f0" }} />
                      )}
                      <button
                        onClick={() => setPicked(key)}
                        aria-label={`${nameOf(s)}, ${s.done ? "마침" : isNext ? "다음에 갈 곳" : "아직"}`}
                        aria-pressed={shown ? key === stopKey(shown) : false}
                        data-stop={key}
                        className={`relative flex h-12 w-12 items-center justify-center rounded-full border-[3px] text-lg font-bold transition hover:brightness-95 aria-pressed:outline-3 aria-pressed:outline-offset-2 aria-pressed:outline-ink ${isNext ? "road-next" : ""}`}
                        style={s.done ? { background: color, borderColor: color, color: "#fff" } : { background: "#fff", borderColor: isNext ? color : "#cbd5e1", color: isNext ? color : "#475569" }}
                      >
                        {s.kind === "exam" ? <GraduationCap size={24} /> : s.done ? <Check size={24} strokeWidth={3} /> : i + 1}
                      </button>
                      <span className="mt-1.5 text-xs font-semibold text-slate-600">{isNext ? "다음" : s.kind === "exam" ? "시험" : `${i + 1}강`}</span>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </Modal>
  );
}
