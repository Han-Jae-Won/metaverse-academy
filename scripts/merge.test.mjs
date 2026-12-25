import test from "node:test";
import assert from "node:assert/strict";
import { mergeSaves } from "../lib/account/merge.ts";

const main = (o) => ({ main: o });

test("coins earned on two devices add up, coins spent stay spent", () => {
  const m = mergeSaves(main({ coins: 100, owned: [] }), main({ coins: 130, owned: [] }), main({ coins: 40, owned: ["cap"] }));
  assert.deepEqual(m, main({ coins: 70, owned: ["cap"] }));
});

test("a device joining an account never adds the numbers twice", () => {
  const m = mergeSaves(null, main({ coins: 50, name: "새싹_1", stamps: ["a"] }), main({ coins: 80, name: "하늘", stamps: ["b"] }));
  assert.deepEqual(m, main({ coins: 80, name: "하늘", stamps: ["b", "a"] }));
});

test("lessons from both sides are kept and best scores are not added", () => {
  const m = mergeSaves(
    main({ completedLessons: {}, bestScores: { word: 10 } }),
    main({ completedLessons: { e1: true }, bestScores: { word: 40 } }),
    main({ completedLessons: { p1: true }, bestScores: { word: 30 } }),
  );
  assert.deepEqual(m, main({ completedLessons: { p1: true, e1: true }, bestScores: { word: 40 } }));
});

test("an item put away on one device stays away", () => {
  const m = mergeSaves(main({ roomItems: ["lamp", "plant"] }), main({ roomItems: ["plant"] }), main({ roomItems: ["lamp", "plant", "globe"] }));
  assert.deepEqual(m, main({ roomItems: ["plant", "globe"] }));
});

test("fish caught on two devices add up, the biggest one is kept", () => {
  const doc = (caught, best, n) => ({ fishing: { caught, best, paid: { date: "2026-12-25", n } } });
  const m = mergeSaves(doc({ carp: 1 }, { carp: 40 }, 1), doc({ carp: 2, eel: 1 }, { carp: 60, eel: 70 }, 3), doc({ carp: 3 }, { carp: 55 }, 2));
  assert.deepEqual(m, doc({ carp: 4, eel: 1 }, { carp: 60, eel: 70 }, 4));
});

test("the first certificate issued is kept", () => {
  const m = mergeSaves(main({ certificates: {} }), main({ certificates: { english: { serial: "B" } } }), main({ certificates: { english: { serial: "A" } } }));
  assert.equal(m.main.certificates.english.serial, "A");
});

test("daily progress comes whole from the later day", () => {
  const day = (missionDay, progress, streak, lastCheckIn) => ({ retention: { missionDay, progress, streak, lastCheckIn } });
  const m = mergeSaves(day("2026-12-22", { game: 1 }, 2, "2026-12-22"), day("2026-12-24", { chat: 1 }, 1, "2026-12-24"), day("2026-12-23", { game: 5 }, 3, "2026-12-23"));
  assert.deepEqual(m, day("2026-12-24", { chat: 1 }, 1, "2026-12-24"));
  const t = mergeSaves(null, { adventure: { treasure: { date: "2026-12-24", got: [1] } } }, { adventure: { treasure: { date: "2026-12-23", got: [2, 3] } } });
  assert.deepEqual(t.adventure.treasure, { date: "2026-12-24", got: [1] });
});

test("stamp days and postcards from both devices are kept", () => {
  const adv = (o) => ({ adventure: o });
  const m = mergeSaves(
    adv({ quizDone: [] }),
    adv({ quizDone: [], stampDays: { eiffel: "2026-12-25" }, postcards: ["eiffel"] }),
    adv({ quizDone: [], stampDays: { bigben: "2026-12-24" }, postcards: ["bigben"] }),
  );
  assert.deepEqual(m, adv({ quizDone: [], stampDays: { bigben: "2026-12-24", eiffel: "2026-12-25" }, postcards: ["bigben", "eiffel"] }));
});
