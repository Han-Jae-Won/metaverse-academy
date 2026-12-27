import test from "node:test";
import assert from "node:assert/strict";
import { useTsImports } from "./ts-imports.mjs";

// A browser just big enough for the stores: a localStorage that already holds an old save.
const disk = new Map();
globalThis.localStorage = { getItem: (k) => disk.get(k) ?? null, setItem: (k, v) => disk.set(k, v), removeItem: (k) => disk.delete(k) };
globalThis.window = globalThis;

/** What the store wrote before it was split into parts. */
const old = {
  name: "민지", isGuest: false, bodyColor: "#5eead4", hat: "cap", look: { pet: "cat" }, coins: 75, owned: ["hat-cap", "pet-cat", "color-mint"],
  roomItems: ["bed"], roomLayout: { bed: "2,2,1" }, roomStyle: { paper: "sky" }, completedLessons: { "en-1": true }, finalScores: { english: 0.9 },
  certificates: { english: { courseId: "english", issuedAt: "2026-12-01T00:00:00.000Z", serial: "MA-EN-ABC123", score: 90 } }, bestScores: { words: 120 },
  lastHall: "coding", stamps: ["eiffel"], animals: ["lion"], meditation: { days: ["2026-12-20"], minutes: 3 }, journal: [{ date: "2026-12-20", items: ["고마워요"] }], moods: { "2026-12-20": "sun" },
  studyMinutes: 25, studySessions: 1, oxWins: 2, guestbookDay: "2026-12-20",
};
disk.set("metaverse-academy-v1", JSON.stringify({ state: old, version: 0 }));

useTsImports();
const { useStore } = await import("../lib/store.ts");
const { NEW_LEARNING, NEW_MONEY, NEW_STYLE, NEW_SAVE } = await import("../lib/store-parts/saved.ts");
const { settle } = await import("../lib/purchase.ts");
const state = () => useStore.getState();
const saved = () => JSON.parse(disk.get("metaverse-academy-v1"));

test("an old save opens whole, and is written back in the same shape", () => {
  for (const k of Object.keys(old)) assert.deepEqual(state()[k], old[k], k);
  state().setPanel("shop"); // any change writes the save again; windows are not part of it
  assert.deepEqual(saved(), { state: old, version: 0 });
});

test("each field belongs to one part only", () => {
  const all = [NEW_LEARNING, NEW_MONEY, NEW_STYLE].flatMap(Object.keys);
  assert.equal(new Set(all).size, all.length);
  assert.deepEqual([...all].sort(), Object.keys(old).sort());
});

test("changing one part leaves the others as they were", () => {
  const before = saved().state;
  const changed = () => Object.keys(old).filter((k) => JSON.stringify(saved().state[k]) !== JSON.stringify(before[k]));
  state().setHat("none");
  assert.deepEqual(changed(), ["hat"]);
  state().recordGame("words", 200);
  assert.deepEqual(changed().sort(), ["bestScores", "hat"]);
});

test("buying: pays once, keeps the thing, and says how much is missing", () => {
  useStore.setState({ coins: 75, owned: [] });
  assert.equal(state().buy("hat-beanie", 40), true);
  assert.deepEqual([state().coins, state().owned], [35, ["hat-beanie"]]);
  assert.equal(state().buy("hat-beanie", 40), true, "already yours");
  assert.equal(state().coins, 35, "not charged twice");
  assert.equal(state().buy("hat-crown", 200), false);
  assert.equal(state().coins, 35);
  assert.equal(state().toast, "코인이 165개 모자라요. 강의, 게임, 보물찾기로 모아 봐요!");
});

test("seeds are used up: they can be bought again and are not kept", () => {
  assert.deepEqual(settle({ coins: 30, owned: [] }, null, 15), { coins: 15, owned: [] });
  assert.equal(settle({ coins: 10, owned: [] }, null, 15), null);
  assert.deepEqual(settle({ coins: 0, owned: [] }, null, 0), { coins: 0, owned: [] });
});

test("starting over clears the save and keeps its shape", () => {
  state().resetAll();
  assert.deepEqual(saved().state, NEW_SAVE);
});

test("the pond's visitors pay once, and removing today's journal page does not pay a second first page", () => {
  const day = (n) => new Date(Date.UTC(2026, 0, n)).toISOString().slice(0, 10);
  useStore.setState({ coins: 0, meditation: { days: [day(1)], minutes: 1 } });
  state().logMeditation(1);
  state().logMeditation(1);
  assert.equal(state().coins, 10);
  assert.deepEqual([state().meditation.days.length, state().meditation.minutes], [2, 3]);
  useStore.setState({ coins: 0, journal: [{ date: day(1), items: ["옛날"] }] });
  state().addJournal(["하나"]);
  state().removeJournal(0);
  state().addJournal(["둘"]);
  assert.equal(state().coins, 5);
  assert.deepEqual(state().journal.map((j) => j.items), [["둘"], [], ["옛날"]]);
  state().removeJournal(2);
  assert.equal(state().journal.length, 2);
});
