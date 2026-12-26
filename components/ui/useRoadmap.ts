"use client";

import { courseList, useContent } from "@/lib/content-client";
import { hallOfCourse } from "@/lib/halls";
import { nextStop, roadOf } from "@/lib/roadmap";
import { useStore } from "@/lib/store";

/** Every course as a road, and the one next stop. The entrance card and the map both use it, so they always agree. */
export function useRoadmap() {
  const content = useContent((s) => s.content);
  const completed = useStore((s) => s.completedLessons);
  const certs = useStore((s) => s.certificates);
  const lastHall = useStore((s) => s.lastHall);
  const roads = courseList(content)
    .map((c) => roadOf(c, completed, certs))
    // the hall they were last in comes first
    .sort((a, b) => Number(hallOfCourse(b.course.id).id === lastHall) - Number(hallOfCourse(a.course.id).id === lastHall));
  return { roads, next: nextStop(roads) };
}
