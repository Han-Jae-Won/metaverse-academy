import test from "node:test";
import assert from "node:assert/strict";
import { CUSTOMERS, MONEY, changeOf, checkChange, checkPizza, cutWorks, newShift, orderEn, pizzaStars, pointsFor, shareOf } from "../lib/pizzaMath.ts";

function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const LEVELS = ["sprout", "chef", "master"];
const orders = (level) => Array.from({ length: 400 }, (_, i) => newShift(level, seeded(i * 7919 + 1))).flat();

for (const level of LEVELS)
  test(`${level}: every order can be cut, boxed and paid for`, () => {
    for (const o of orders(level)) {
      const cuts = o.cuts.filter((c) => cutWorks(o, c));
      assert.ok(cuts.length > 0, JSON.stringify(o));
      const share = shareOf(o);
      assert.ok(share.n < share.d, "less than a whole pizza");
      for (const cut of cuts) {
        const counts = o.parts.map((p) => (p.frac.n * cut) / p.frac.d);
        assert.ok(checkPizza(o, cut, counts).ok);
        assert.ok(!checkPizza(o, cut, [counts[0] + 1, ...counts.slice(1)]).ok);
      }
      // what is on the bill is what the customer pays
      const billed = o.byShare ? (o.bill[0].price * share.n) / share.d : o.bill.reduce((n, b) => n + b.price, 0);
      assert.equal(o.total, billed);
      const change = changeOf(o);
      assert.ok(change > 0 && change < 10000 && change % 100 === 0, JSON.stringify(o));
      let left = change;
      let pieces = 0;
      for (const m of MONEY) [pieces, left] = [pieces + Math.floor(left / m), left % m];
      assert.ok(left === 0 && pieces <= 12, `${change} takes ${pieces} pieces`);
      assert.ok(checkChange(o, change).ok);
      assert.ok(!checkChange(o, change + 100).ok && !checkChange(o, change - 100).ok);
      assert.match(orderEn(o), /^[A-Z][a-z ]+, please\.$/);
    }
  });

test("a cut that cannot make the fraction is never accepted, and the second hint names one that can", () => {
  for (const level of LEVELS)
    for (const o of orders(level))
      for (const cut of o.cuts.filter((c) => !cutWorks(o, c)))
        for (let n = 0; n <= cut; n++) {
          const v = checkPizza(o, cut, o.parts.map(() => n), 1);
          assert.ok(!v.ok);
          assert.ok(o.cuts.some((c) => cutWorks(o, c) && v.say.includes(`${c}조각으로 잘라`)), v.say);
        }
});

test("Korean particles follow the way a fraction is read", () => {
  const order = (n, d, cuts = [4, 6, 8]) => ({ parts: [{ topping: "pepperoni", frac: { n, d } }], cuts, bill: [], byShare: false, total: 0, paid: 0 });
  assert.match(checkPizza(order(3, 4), 8, [6]).say, /6\/8은 3\/4과/);
  assert.match(checkPizza(order(2, 3), 6, [4]).say, /4\/6는 2\/3와/);
  assert.match(checkPizza(order(1, 2), 4, [2]).say, /2\/4는 1\/2과/);
  assert.match(checkPizza(order(2, 3, [2, 3, 4]), 3, [2]).say, /2\/3예요/);
});

test("stars: a perfect shift earns three, being shown every answer earns none", () => {
  const steps = CUSTOMERS * 2;
  assert.equal(pointsFor(0) * steps, 100);
  assert.equal(pizzaStars(pointsFor(0) * steps), 3);
  assert.equal(pizzaStars(pointsFor(2) * steps), 0);
});
