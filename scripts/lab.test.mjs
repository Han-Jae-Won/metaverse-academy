import test from "node:test";
import assert from "node:assert/strict";
import { LABS, QUESTIONS, SEEDS, SEEN, BEHIND, daysBetween, josa, judge, lookChoices, measure, rollOf } from "../lib/labScience.ts";
import { mergeSaves } from "../lib/account/merge.ts";

const trial = (lab, setup) => ({ setup, values: measure(lab, setup) });
const setups = (lab) => LABS[lab].variables.reduce((all, v) => all.flatMap((s) => v.options.map((_, i) => [...s, i])), [[]]);
const question = (id) => QUESTIONS.find((q) => q.id === id);
const at = (q) => LABS[q.lab].variables.findIndex((v) => v.id === q.vary);

for (const q of QUESTIONS)
  test(`${q.id}: changing only the right thing from the start settles it`, () => {
    const i = at(q);
    const all = LABS[q.lab].variables[i].options.map((_, k) => trial(q.lab, LABS[q.lab].start.with(i, k)));
    assert.ok(judge(q, all).ready);
    assert.ok(!judge(q, all.slice(0, 1)).ready);
  });

test("whatever is compared fairly shows the answer that counts as right", () => {
  const shows = {
    "volcano-liquid": (v) => v[0] > 0 && v[1] > 0 && v[2] === 0,
    "volcano-soap": (v) => v[1] > v[0],
    "volcano-cups": (v) => v.some((h, i) => i && h > v[i - 1]) && v.some((h, i) => i && h === v[i - 1]),
    "ramp-weight": (v, all) => new Set(all.map((x) => x.join())).size === 1,
    "ramp-height": (v, all) => all.every((x, i) => !i || x[1] > all[i - 1][1]),
    "ramp-floor": (v, all) => all[0][1] > all[1][1] && all[1][1] > all[2][1],
  };
  for (const q of QUESTIONS) {
    let settled = 0;
    for (const s of setups(q.lab)) {
      const { ready, fair } = judge(q, LABS[q.lab].variables[at(q)].options.map((_, k) => trial(q.lab, s.with(at(q), k))));
      if (!ready) continue;
      settled++;
      const all = [...fair].sort((a, b) => a.setup[at(q)] - b.setup[at(q)]).map((t) => t.values);
      assert.ok(shows[q.id](all.map((v) => v[0]), all), `${q.id} ${s}`);
    }
    assert.ok(settled > 0);
  }
});

test("changing two things at once is never enough, and is pointed out", () => {
  const q = question("ramp-height");
  const p = judge(q, [trial("ramp", [0, 0, 0]), trial("ramp", [0, 1, 1])]);
  assert.ok(!p.ready);
  assert.match(p.hint, /한꺼번에 2가지/);
  assert.match(judge(q, [trial("ramp", [0, 0, 0]), trial("ramp", [1, 0, 0])]).hint, /빗면 높이가 궁금해요/);
});

test("water or too little soda gets a hint instead of a conclusion", () => {
  const cups = (soda, liquid) => [0, 1, 2, 3].map((c) => trial("volcano", [soda, liquid, c, 0]));
  assert.match(judge(question("volcano-cups"), cups(1, 2)).hint, /물로는/);
  assert.match(judge(question("volcano-cups"), cups(0, 0)).hint, /2숟가락/);
  assert.ok(judge(question("volcano-cups"), cups(2, 1)).ready);
  assert.match(judge(question("volcano-soap"), [trial("volcano", [1, 2, 0, 0]), trial("volcano", [1, 2, 0, 1])]).hint, /물로는/);
});

test("a rolling ball only moves forward and stops where it was measured", () => {
  for (const s of setups("ramp")) {
    const r = rollOf(s);
    let last = 0;
    for (let t = 0; t <= r.total + 1; t += 0.05) {
      assert.ok(r.at(t) >= last - 1e-9);
      last = r.at(t);
    }
    assert.ok(Math.abs(last - 1 - r.distance) < 1e-9);
    assert.ok(r.distance <= 6.01, "fits in the picture");
  }
});

test("plants grow every day, and only one of the three sentences is right", () => {
  for (const seed of SEEDS)
    seed.days.forEach((day, i) => {
      if (i) assert.ok(day.cm > seed.days[i - 1].cm);
      const c = lookChoices(seed, i + 1);
      assert.equal(new Set(c).size, 3);
      assert.equal(c.filter((s) => s === day.stage).length, 1);
      assert.ok(c.every((s) => SEEN[s] && BEHIND[s]));
    });
});

test("days are counted across months, and particles follow the word", () => {
  assert.equal(daysBetween("2026-12-31", "2027-01-02"), 2);
  assert.equal(josa("액체의 양", "을", "를"), "액체의 양을");
  assert.equal(josa("주방 세제", "이", "가"), "주방 세제가");
});

test("saves: waterings of one plant join up, a newer plant replaces an older one", () => {
  const lab = (plant) => ({ lab: { plant } });
  const bean = (watered) => ({ date: "2026-12-20T01:00:00.000Z", seed: "bean", watered });
  const m = mergeSaves(lab(bean(["2026-12-20"])), lab(bean(["2026-12-20", "2026-12-21"])), lab(bean(["2026-12-20", "2026-12-22"])));
  assert.deepEqual([...m.lab.plant.watered].sort(), ["2026-12-20", "2026-12-21", "2026-12-22"]);
  const tomato = { date: "2026-12-23T01:00:00.000Z", seed: "tomato", watered: ["2026-12-23"] };
  assert.deepEqual(mergeSaves(null, lab(tomato), lab(bean(["2026-12-20"]))).lab.plant, tomato);
});
