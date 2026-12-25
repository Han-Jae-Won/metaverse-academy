import test from "node:test";
import assert from "node:assert/strict";
import { CHANT, GONGGI_LEVELS, RETRO_RULES, starsFor } from "../lib/retroGames.ts";

function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Plays rounds with a player whose timing is off by about `sloppy` seconds. `plan` says when to press. */
function play(id, plan, sloppy, rounds = 200) {
  const scores = [];
  for (let n = 1; n <= rounds; n++) {
    const rnd = seeded(n * 7919);
    const off = () => (rnd() + rnd() - 1) * 2 * sloppy;
    const g = RETRO_RULES[id](seeded(n * 104729));
    const me = { off, wait: 0, key: "", err: 0 };
    let time = 0;
    while (!g.done) {
      plan(g, me, 1 / 60);
      g.step(1 / 60);
      g.events.length = 0;
      time += 1 / 60;
      assert.ok(time < 240, `${id} ends`);
      assert.ok(g.score >= 0 && g.score <= 100 && g.lives >= 0, `${id} ${g.score}`);
    }
    scores.push(g.score);
  }
  return scores.reduce((a, b) => a + b) / rounds;
}
/** A fresh timing error for each new thing to react to. */
const err = (me, key) => {
  if (me.key !== key) [me.key, me.err] = [key, me.off()];
  return me.err;
};

const PLANS = {
  biseok(g, me, dt) {
    if (g.mode === "walk") {
      me.wait -= dt;
      if (g.shake < 0.45 && me.wait <= 0) [me.wait] = [0.22, g.press()];
    } else if (g.mode === "aim") {
      // the mark moves 2 / period per second
      const e = err(me, `${g.stage}/${g.lives}`);
      if (g.t > 0.5 && Math.abs(g.mark - Math.min(0.95, g.target + e)) < 0.02) g.press();
    }
  },
  jegi(g, me) {
    if (g.mode === "ready" && g.t > 0.3) g.press();
    if (g.mode === "air" && g.t >= g.air - 0.02 + err(me, `${g.kicks}/${g.lives}`)) g.press();
  },
  ttakji(g, me) {
    const e = err(me, `${g.throwsLeft}${g.mode}`);
    if (g.mode === "aim" && g.t > 0.3 && Math.abs(g.aim - Math.max(-0.95, Math.min(0.95, g.gap + e * 1.8))) < 0.04) g.press();
    if (g.mode === "power" && g.t >= (1.3 - g.flipped * 0.07) / 2 + e) g.press();
  },
  gonggi(g, me) {
    const e = err(me, `${g.level}/${g.turn}/${g.lives}/${g.mode}`);
    if ((g.mode === "ready" || g.mode === "rest") && g.t > 0.3) g.press();
    if (g.mode === "up") {
      if (g.picked < GONGGI_LEVELS[g.level][g.turn]) {
        if (g.t > 0.3 + g.picked * 0.2) g.press();
      } else if (g.t >= g.air - 0.08 + e) g.press();
    }
    if ((g.mode === "back" || g.mode === "snatch") && g.t >= g.air + e) g.press();
  },
  mugunghwa(g, me) {
    // walks through the whole chant and lets go only on seeing the turn
    if (g.mode === "chant") g.press();
    else if (g.t > 0.2 + Math.abs(err(me, `${g.timeLeft > 0 ? g.beats[0] : 0}`))) g.release();
  },
};

for (const id of Object.keys(PLANS))
  test(`${id}: a careful player does well, a clumsy one still gets somewhere`, () => {
    const good = play(id, PLANS[id], 0.03);
    const clumsy = play(id, PLANS[id], 0.13);
    console.log(id, "careful", Math.round(good), "clumsy", Math.round(clumsy));
    assert.ok(good >= 80, `careful ${good}`);
    assert.ok(clumsy >= 20 && clumsy <= good, `clumsy ${clumsy}`);
  });

test("hammering the button or doing nothing earns no stars", () => {
  for (const id of Object.keys(RETRO_RULES)) {
    const mash = play(id, (g, me, dt) => { me.wait -= dt; if (me.wait <= 0) [me.wait] = [0.12, g.press()]; }, 0, 60);
    assert.ok(starsFor(mash) <= 1, `${id} mashing scores ${mash}`);
    const g = RETRO_RULES[id](seeded(5));
    for (let i = 0; i < 60 * 70; i++) g.step(1 / 60);
    assert.equal(starsFor(g.score), 0);
  }
});
