// Halls, lessons and landmarks point at each other by id. A typo would only show up as a missing window or a crash,
// so every id is checked here: no doubles, and nothing points at something that isn't there.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const { HALLS, HALL_IDS, hallCourseIds } = await import("../lib/halls.ts");
const { COURSES, COURSE_LIST } = await import("../lib/courses/index.ts");
const { COURSE_IDS } = await import("../lib/content.ts");
const { LANDMARKS, REGIONS } = await import("../lib/landmarks.ts");
const { FIELD_MISSIONS } = await import("../lib/fieldMissions.ts");
const { BOOKS } = await import("../lib/bookStories.ts");
const { CHAPTERS, VILLAGERS } = await import("../lib/storyChapters.ts");

const doubles = (ids) => ids.filter((id, i) => ids.indexOf(id) !== i);
const lessonIds = new Map(COURSE_LIST.map((c) => [c.id, new Set(c.lessons.map((l) => l.id))]));

test("halls, lessons and 114 landmarks are all there", () => {
  // Added or removed one on purpose? Change the number here, and in README.md.
  assert.equal(HALL_IDS.length, 15);
  assert.equal(COURSE_LIST.flatMap((c) => c.lessons).length, 59);
  assert.equal(LANDMARKS.length, 114);
});

test("no two things share an id", () => {
  assert.deepEqual(doubles(HALL_IDS), []);
  assert.deepEqual(doubles(COURSE_IDS), []);
  assert.deepEqual(doubles(COURSE_LIST.flatMap((c) => c.lessons.map((l) => l.id))), [], "lessons, across all courses");
  assert.deepEqual(doubles(LANDMARKS.map((l) => l?.id)), [], "landmarks");
  assert.deepEqual(doubles(LANDMARKS.map((l) => l?.name)), [], "landmark names");
});

test("lists and records name the same things", () => {
  assert.deepEqual(Object.keys(HALLS).sort(), [...HALL_IDS].sort());
  for (const id of HALL_IDS) assert.equal(HALLS[id].id, id);
  assert.deepEqual(Object.keys(COURSES).sort(), [...COURSE_IDS].sort());
  assert.deepEqual(COURSE_LIST.map((c) => c.id).sort(), [...COURSE_IDS].sort());
  for (const id of COURSE_IDS) assert.equal(COURSES[id].id, id);
});

test("every course is taught in exactly one hall", () => {
  const taught = HALL_IDS.flatMap((id) => hallCourseIds(HALLS[id]));
  assert.deepEqual([...taught].sort(), [...COURSE_IDS].sort());
});

test("every building opens a window that exists, on a lot of its own", () => {
  const table = readFileSync(new URL("../components/ui/panels.tsx", import.meta.url), "utf8");
  const rows = new Set([...table.matchAll(/^ {2}"?([a-z]+:?)"?: \{/gm)].map((m) => m[1]));
  assert.ok(rows.size > 30, "found the table of windows");
  for (const id of HALL_IDS) {
    const { buildings } = HALLS[id];
    assert.deepEqual(doubles(buildings.map((b) => b.lot)), [], `${id}: lots`);
    for (const { panel } of buildings) assert.ok(rows.has(panel.replace(/:.*/, ":")), `${id}: no window called "${panel}"`);
  }
});

test("every landmark stands on a continent and has something to say", () => {
  const regions = REGIONS.map((r) => r.id);
  for (const l of LANDMARKS) {
    assert.ok(l, "a landmark names a continent that doesn't exist");
    assert.ok(regions.includes(l.region), `${l.id}: ${l.region}`);
    assert.ok(l.pos.every(Number.isFinite), `${l.id}: position`);
    assert.ok(l.name && l.facts.length && l.phrases.length, `${l.id}: name, facts and phrases`);
  }
});

test("missions, picture books and the story point at real lessons and places", () => {
  const places = new Set(LANDMARKS.map((l) => l.id));
  for (const id of Object.keys(FIELD_MISSIONS)) assert.ok(places.has(id), `mission at unknown landmark "${id}"`);
  const links = [
    ...Object.entries(FIELD_MISSIONS).map(([id, m]) => [`mission ${id}`, m.lesson]),
    ...BOOKS.map((b) => [`book ${b.id}`, b.lesson]),
    ...CHAPTERS.flatMap((c) => c.lessons.map((l) => [`chapter ${c.id}`, l])),
  ];
  assert.ok(links.length > 15);
  for (const [from, l] of links) assert.ok(lessonIds.get(l.courseId)?.has(l.id), `${from} points at missing lesson ${l.courseId}/${l.id}`);
  assert.deepEqual(doubles(VILLAGERS.map((v) => v.id)), []);
});

test("every hall has a short line of its own that fits on one row of a phone", () => {
  const lines = HALL_IDS.map((id) => HALLS[id].brief);
  for (const line of lines) assert.ok(line.length >= 8 && line.length <= 16, line);
  assert.equal(new Set(lines).size, lines.length);
});
