import { pageview } from "@vercel/analytics";
import { useStore } from "./store";

/**
 * How far first-time visitors get, from arriving to finishing their first lesson.
 * Each device sends each step at most once, so the page views of two steps can be divided:
 *   /first/home/5-done ÷ /first/home/1-arrive = newcomers at the entrance who finished a lesson
 * "link" instead of "home" means they came straight into a hall and never saw the entrance.
 * Someone who has already finished a lesson (also on another device, once their code is entered) is not counted further.
 */
const STEPS = { arrive: "1-arrive", pick: "2-pick", look: "2-look", lesson: "3-lesson", quiz: "4-quiz", done: "5-done" };
export type FirstStep = keyof typeof STEPS;

const KEY = "metaverse-academy-first-visit-v1";
/** `sent: null`: finished, or not a newcomer. */
type Visit = { from: "home" | "link"; sent: FirstStep[] | null };

function read(): Visit | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}
/** False when the device can't remember it: then nothing may be sent, or every visit would count as a first one. */
function write(v: Visit): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}

function send(visit: Visit, step: FirstStep) {
  if (!visit.sent || visit.sent.includes(step)) return;
  if (write({ ...visit, sent: step === "done" ? null : [...visit.sent, step] })) pageview({ route: "/first", path: `/first/${visit.from}/${STEPS[step]}` });
}

/** Call once per device visit; `isNew` is whether the device had no saved nickname when the page loaded. */
export function startFirstVisit(from: Visit["from"], isNew: boolean) {
  if (read()) return;
  if (isNew) send({ from, sent: [] }, "arrive");
  else write({ from, sent: null });
}

/** The first way in from the entrance: a lesson picked there, or a look around. */
export function firstEntry(pickedLesson: boolean) {
  const visit = read();
  if (visit?.from !== "home" || !visit.sent || visit.sent.includes("pick") || visit.sent.includes("look")) return;
  send(visit, pickedLesson ? "pick" : "look");
}

export function firstLessonStep(step: "lesson" | "quiz" | "done") {
  const visit = read();
  if (!visit?.sent) return;
  const finished = Object.keys(useStore.getState().completedLessons).length;
  if (finished > (step === "done" ? 1 : 0)) write({ ...visit, sent: null });
  else send(visit, step);
}
