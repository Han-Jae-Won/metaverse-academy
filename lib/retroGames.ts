/**
 * Rules of the five alley games. Every game is played with one button (press, hold, release),
 * so it works the same with a thumb, a mouse or the space bar.
 * Nothing here draws, makes sound or imports anything, so scripts/retro.test.mjs can play it.
 */
export type RetroId = "biseok" | "jegi" | "ttakji" | "gonggi" | "mugunghwa";
type Rnd = () => number;
/** Things that just happened, for sounds. The screen empties the list every frame. */
export type RetroEvent = "press" | "good" | "perfect" | "bad" | "step" | "clear" | "syllable" | "turn";

type Base = {
  /** 0 to 100. Final once `done`. */
  score: number;
  done: boolean;
  /** Tries left, shown as hearts. */
  lives: number;
  events: RetroEvent[];
  /** Seconds since the current mode began. */
  t: number;
  press: () => void;
  release: () => void;
  step: (dt: number) => void;
};

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Back and forth between 0 and 1, once every `period` seconds. */
export const sweep = (t: number, period: number) => 1 - Math.abs(((t / period) % 1) * 2 - 1);

/* ------------------------------------------------------------------ */
/* 비석치기                                                             */
/* ------------------------------------------------------------------ */

export const BISEOK_STAGES = ["던지기", "발등", "무릎 사이", "배 위", "어깨", "머리"];
export const BISEOK_STEPS = 8;
export const BISEOK_TIME = 9;
/** How much each step shakes the stone, how close the drop must be, and how fast the mark moves. */
const BISEOK = [
  { shake: 0, near: 0.085, period: 2.4 },
  { shake: 0.32, near: 0.1, period: 2.2 },
  { shake: 0.36, near: 0.095, period: 2.1 },
  { shake: 0.4, near: 0.09, period: 2 },
  { shake: 0.44, near: 0.085, period: 1.9 },
  { shake: 0.48, near: 0.08, period: 1.8 },
];
const SHAKE_CALMS = 0.62;
export type Biseok = Base & {
  id: "biseok";
  stage: number;
  /** aim: the mark sweeps over the ground. fly: stone in the air. walk: carry the stone. fell: it dropped. */
  mode: "aim" | "fly" | "walk" | "hit" | "missed" | "fell";
  /** Where the standing stone is, and where yours lands: 0 to 1 along the ground. */
  target: number;
  mark: number;
  steps: number;
  shake: number;
  timeLeft: number;
};
export function biseok(rnd: Rnd = Math.random): Biseok {
  const g: Biseok = {
    id: "biseok", score: 0, done: false, lives: 3, events: [], t: 0, stage: 0, mode: "aim", target: 0.6, mark: 0, steps: 0, shake: 0, timeLeft: BISEOK_TIME,
    press() {
      if (g.done) return;
      if (g.mode === "aim") {
        g.mode = "fly";
        g.t = 0;
        g.events.push("press");
      } else if (g.mode === "walk") {
        g.steps++;
        g.shake += BISEOK[g.stage].shake * (0.9 + rnd() * 0.2);
        g.events.push("step");
        if (g.shake >= 1) fail("fell");
        else if (g.steps >= BISEOK_STEPS) {
          g.mode = "aim";
          g.t = 0;
        }
      }
    },
    release() {},
    step(dt) {
      if (g.done) return;
      g.t += dt;
      if (g.mode === "aim") g.mark = sweep(g.t, BISEOK[g.stage].period);
      else if (g.mode === "fly" && g.t > 0.55) {
        if (Math.abs(g.mark - g.target) <= BISEOK[g.stage].near) {
          g.mode = "hit";
          g.t = 0;
          g.score = (g.stage + 1) * 15;
          g.events.push("good");
        } else fail("missed");
      } else if (g.mode === "walk") {
        g.shake = Math.max(0, g.shake - SHAKE_CALMS * dt);
        g.timeLeft -= dt;
        if (g.timeLeft <= 0) fail("fell");
      } else if (g.mode === "hit" && g.t > 1.1) {
        if (g.stage === BISEOK_STAGES.length - 1) {
          g.score = 90 + [0, 3, 6, 10][g.lives];
          g.done = true;
          g.events.push("clear");
        } else {
          g.stage++;
          setUp();
        }
      } else if ((g.mode === "missed" || g.mode === "fell") && g.t > 1.2) {
        if (g.lives === 0) g.done = true;
        else setUp();
      }
    },
  };
  function setUp() {
    g.mode = g.stage === 0 ? "aim" : "walk";
    g.t = g.steps = g.shake = g.mark = 0;
    g.timeLeft = BISEOK_TIME;
    g.target = 0.45 + rnd() * 0.4;
  }
  function fail(mode: "missed" | "fell") {
    g.mode = mode;
    g.t = 0;
    g.lives--;
    g.events.push("bad");
  }
  setUp();
  return g;
}

/* ------------------------------------------------------------------ */
/* 제기차기                                                             */
/* ------------------------------------------------------------------ */

export const JEGI_GOAL = 30;
/** Seconds before and after the jegi reaches your foot in which a kick counts. */
const JEGI_EARLY = 0.17;
const JEGI_LATE = 0.1;
export type Jegi = Base & {
  id: "jegi";
  mode: "ready" | "air" | "dropped";
  kicks: number;
  /** Seconds the jegi is up this time. */
  air: number;
  /** Seconds since the foot last moved, for drawing. */
  foot: number;
  /** The last kick hit nothing. */
  whiff: boolean;
  perfect: boolean;
};
export function jegi(rnd: Rnd = Math.random): Jegi {
  const g: Jegi = {
    id: "jegi", score: 0, done: false, lives: 2, events: [], t: 0, mode: "ready", kicks: 0, air: 1.3, foot: 9, whiff: false, perfect: false,
    press() {
      if (g.done) return;
      if (g.mode === "ready") {
        g.foot = 0;
        up();
        g.events.push("press");
      } else if (g.mode === "air" && g.foot > (g.whiff ? 0.5 : 0.2)) {
        g.foot = 0;
        const off = g.t - g.air;
        // kicking at nothing leaves you off balance for a moment, so hammering the button does not work
        g.whiff = off < -JEGI_EARLY;
        if (g.whiff) return;
        g.kicks++;
        g.perfect = Math.abs(off) < 0.05;
        g.score = Math.min(100, Math.round((g.kicks / JEGI_GOAL) * 100));
        g.events.push(g.perfect ? "perfect" : "good");
        if (g.kicks >= JEGI_GOAL) {
          g.done = true;
          g.events.push("clear");
        } else up();
      }
    },
    release() {},
    step(dt) {
      if (g.done) return;
      g.t += dt;
      g.foot += dt;
      if (g.mode === "air" && g.t > g.air + JEGI_LATE) {
        g.mode = "dropped";
        g.t = 0;
        g.lives--;
        g.events.push("bad");
      } else if (g.mode === "dropped" && g.t > 1.1) {
        if (g.lives === 0) g.done = true;
        else {
          g.mode = "ready";
          g.t = 0;
        }
      }
    },
  };
  function up() {
    g.mode = "air";
    g.t = 0;
    g.air = (1.3 - 0.45 * clamp(g.kicks / 24)) * (0.88 + rnd() * 0.24);
  }
  return g;
}
/** Height of the jegi over the foot, in pixels. */
export function jegiHeight(g: Jegi) {
  if (g.mode === "ready") return 0;
  const top = 38 + 72 * (g.air - 0.7);
  const u = g.t / g.air;
  return g.mode === "dropped" ? -26 : 4 * top * u * (1 - u);
}

/* ------------------------------------------------------------------ */
/* 딱지치기                                                             */
/* ------------------------------------------------------------------ */

export const TTAKJI_THROWS = 8;
const TTAKJI_NEED = [0.46, 0.55, 0.64, 0.72, 0.78];
export type Ttakji = Base & {
  id: "ttakji";
  mode: "aim" | "power" | "fly" | "flip" | "stay";
  flipped: number;
  throwsLeft: number;
  /** Where air gets under the card, and where you aim: -1 to 1 across it. */
  gap: number;
  aim: number;
  power: number;
  /** How strong the last hit was next to what was needed, 0 to 1. */
  strength: number;
  need: number;
};
export function ttakji(rnd: Rnd = Math.random): Ttakji {
  const g: Ttakji = {
    id: "ttakji", score: 0, done: false, lives: 0, events: [], t: 0, mode: "aim", flipped: 0, throwsLeft: TTAKJI_THROWS, gap: 0.7, aim: 0, power: 0, strength: 0, need: TTAKJI_NEED[0],
    press() {
      if (g.done) return;
      if (g.mode === "aim") {
        g.mode = "power";
        g.t = 0;
        g.events.push("press");
      } else if (g.mode === "power") {
        g.mode = "fly";
        g.t = 0;
        g.throwsLeft--;
        g.events.push("press");
      }
    },
    release() {},
    step(dt) {
      if (g.done) return;
      g.t += dt;
      if (g.mode === "aim") g.aim = sweep(g.t, 2.3 - g.flipped * 0.12) * 2 - 1;
      else if (g.mode === "power") g.power = sweep(g.t, 1.3 - g.flipped * 0.07);
      else if (g.mode === "fly" && g.t > 0.3) {
        g.strength = clamp(1.12 - Math.abs(g.aim - g.gap) / 0.6) * g.power;
        g.t = 0;
        if (g.strength >= g.need) {
          g.mode = "flip";
          g.flipped++;
          g.score = g.flipped * 20;
          g.events.push("good");
        } else {
          // each hit loosens the card a little
          g.need -= 0.05;
          g.mode = "stay";
          g.events.push("bad");
        }
      } else if ((g.mode === "flip" && g.t > 1.1) || (g.mode === "stay" && g.t > 0.8)) {
        if (g.flipped === TTAKJI_NEED.length || g.throwsLeft === 0) {
          g.done = true;
          if (g.flipped === TTAKJI_NEED.length) g.events.push("clear");
          return;
        }
        if (g.mode === "flip") next();
        g.mode = "aim";
        g.t = 0;
      }
    },
  };
  function next() {
    g.need = TTAKJI_NEED[g.flipped];
    g.gap = (rnd() < 0.5 ? -1 : 1) * (0.45 + rnd() * 0.35);
  }
  next();
  return g;
}

/* ------------------------------------------------------------------ */
/* 공기놀이                                                             */
/* ------------------------------------------------------------------ */

/** Stones to pick up on each toss: ones, twos, three and one, all four. */
export const GONGGI_LEVELS = [[1, 1, 1, 1], [2, 2], [3, 1], [4]];
const GONGGI_EARLY = 0.25;
const GONGGI_LATE = 0.12;
export type Gonggi = Base & {
  id: "gonggi";
  /** 0 to 3 are the levels, 4 is the last one (꺾기). */
  level: number;
  turn: number;
  /** back: all five fly to the back of the hand. snatch: then catch them from the air. */
  mode: "ready" | "up" | "caught" | "missed" | "back" | "rest" | "snatch" | "end";
  air: number;
  picked: number;
  lastPick: number;
  /** Stones already in the hand from earlier turns of this level. */
  held: number;
  /** Stones still with you in the last level: this many points of "age". */
  five: number;
  why: "early" | "late" | "few";
};
export function gonggi(rnd: Rnd = Math.random): Gonggi {
  const g: Gonggi = {
    id: "gonggi", score: 0, done: false, lives: 3, events: [], t: 0, level: 0, turn: 0, mode: "ready", air: 1.5, picked: 0, lastPick: -1, held: 0, five: 5, why: "early",
    press() {
      if (g.done) return;
      if (g.mode === "ready" || g.mode === "rest") {
        g.air = (g.level === 4 ? 1.15 : 1.45 + 0.12 * GONGGI_LEVELS[g.level][g.turn]) * (0.92 + rnd() * 0.16);
        g.mode = g.level < 4 ? "up" : g.mode === "rest" ? "snatch" : "back";
        g.t = g.picked = 0;
        g.lastPick = -1;
        g.events.push("press");
      } else if (g.mode === "up") {
        if (g.picked < GONGGI_LEVELS[g.level][g.turn]) {
          g.picked++;
          g.lastPick = g.t;
          g.events.push("step");
        } else if (g.t >= g.air - GONGGI_EARLY) land();
        else if (g.t - g.lastPick > 0.18) fail("early"); // a double tap right after a pick is forgiven
      } else if (g.mode === "back" || g.mode === "snatch") {
        const off = Math.abs(g.t - g.air);
        const n = off < 0.07 ? 5 : off < 0.11 ? 4 : off < 0.16 ? 3 : off < 0.22 ? 2 : off < 0.4 ? 1 : 0;
        g.five = Math.min(g.five, n);
        afterFive();
      }
    },
    release() {},
    step(dt) {
      if (g.done) return;
      g.t += dt;
      if (g.mode === "up" && g.t > g.air + GONGGI_LATE) fail(g.picked < GONGGI_LEVELS[g.level][g.turn] ? "few" : "late");
      else if ((g.mode === "back" || g.mode === "snatch") && g.t > g.air + 0.25) {
        g.five = 0;
        afterFive();
      } else if (g.mode === "caught" && g.t > 0.6) {
        if (g.turn === GONGGI_LEVELS[g.level].length - 1) {
          g.level++;
          g.turn = g.held = 0;
          g.score = g.level * 18;
        } else {
          g.held += GONGGI_LEVELS[g.level][g.turn];
          g.turn++;
        }
        g.picked = 0;
        g.mode = "ready";
        g.t = 0;
      } else if (g.mode === "missed" && g.t > 1.2) {
        if (g.lives === 0) g.done = true;
        g.picked = 0;
        g.mode = "ready";
        g.t = 0;
      } else if (g.mode === "end" && g.t > 1.2) g.done = true;
    },
  };
  function land() {
    g.mode = "caught";
    g.t = 0;
    g.events.push("good");
  }
  function fail(why: Gonggi["why"]) {
    g.why = why;
    g.mode = "missed";
    g.t = 0;
    g.lives--;
    g.events.push("bad");
  }
  function afterFive() {
    g.t = 0;
    if (g.five > 0 && g.mode === "back") {
      g.mode = "rest";
      g.events.push("good");
      return;
    }
    g.mode = "end";
    g.score = 72 + [0, 6, 11, 17, 22, 28][g.five];
    g.events.push(g.five > 0 ? "clear" : "bad");
  }
  return g;
}

/* ------------------------------------------------------------------ */
/* 무궁화 꽃이 피었습니다                                                 */
/* ------------------------------------------------------------------ */

export const CHANT = ["무", "궁", "화", " 꽃", "이", " 피", "었", "습", "니", "다"];
export const MUGUNGHWA_TIME = 60;
/** You may still be moving for this long after the turn. */
const TURN_GRACE = 0.4;
const WALK = 0.085;
export type Mugunghwa = Base & {
  id: "mugunghwa";
  mode: "chant" | "look" | "caught" | "won";
  /** 0 at the start line, 1 at the tree. */
  at: number;
  speed: number;
  held: boolean;
  timeLeft: number;
  /** When each syllable is said, in seconds from the start of the chant. */
  beats: number[];
  said: number;
  lookFor: number;
  /** Where you are sent back to when caught. */
  back: number;
  friends: { at: number; pace: number; out: boolean }[];
};
export function mugunghwa(rnd: Rnd = Math.random): Mugunghwa {
  const g: Mugunghwa = {
    id: "mugunghwa", score: 0, done: false, lives: 3, events: [], t: 0, mode: "chant", at: 0, speed: 0, held: false, timeLeft: MUGUNGHWA_TIME, beats: [], said: 0, lookFor: 1,
    friends: [0.9, 0.7, 0.8].map((pace) => ({ at: 0, pace, out: false })),
    press() {
      g.held = true;
    },
    release() {
      g.held = false;
    },
    step(dt) {
      if (g.done) return;
      g.t += dt;
      if (g.mode === "won") {
        if (g.t > 1.2) g.done = true;
        return;
      }
      if (g.mode === "caught") {
        g.speed = 0;
        g.at = Math.max(g.back, g.at - 0.5 * dt);
        if (g.t > 1.3) {
          if (g.lives === 0) g.done = true;
          else chant();
        }
        return;
      }
      g.timeLeft -= dt;
      // you cannot stop dead: it takes a moment to stand still
      const want = g.held ? WALK : 0;
      g.speed += clamp(want - g.speed, -WALK * 7 * dt, WALK * 5 * dt);
      g.at = Math.min(1, g.at + g.speed * dt);
      g.score = Math.round(g.at * 50);
      if (g.mode === "chant") {
        for (const f of g.friends) if (!f.out) f.at = Math.min(0.93, f.at + WALK * f.pace * dt);
        while (g.said < CHANT.length && g.t >= g.beats[g.said]) {
          g.said++;
          g.events.push("syllable");
        }
        if (g.t >= g.beats[CHANT.length - 1] + 0.12) {
          g.mode = "look";
          g.t = 0;
          g.lookFor = 1 + rnd() * 0.9;
          g.events.push("turn");
          const f = g.friends[Math.floor(rnd() * 3)];
          if (rnd() < 0.18) f.out = true;
        }
      } else {
        if (g.t > TURN_GRACE && g.speed > 0.004) {
          g.mode = "caught";
          g.t = 0;
          g.lives--;
          g.back = Math.max(0, g.at - 0.2);
          g.events.push("bad");
          return;
        }
        if (g.t > g.lookFor) chant();
      }
      if (g.at >= 1) {
        g.mode = "won";
        g.t = 0;
        g.score = 60 + g.lives * 10 + Math.round(10 * clamp((g.timeLeft - 10) / 20));
        g.events.push("clear");
      } else if (g.timeLeft <= 0) g.done = true;
    },
    back: 0,
  };
  function chant() {
    g.mode = "chant";
    g.t = g.said = 0;
    // some chants dawdle and then rush the end
    const total = 1.7 + rnd() * 1.9;
    const bend = 0.6 + rnd() * 0.8;
    g.beats = CHANT.map((_, i) => total * Math.pow((i + 1) / CHANT.length, bend));
  }
  chant();
  return g;
}

export type RetroGame = Biseok | Jegi | Ttakji | Gonggi | Mugunghwa;
export const RETRO_RULES: Record<RetroId, (rnd?: Rnd) => RetroGame> = { biseok, jegi, ttakji, gonggi, mugunghwa };

/** One to three stars for a finished round. */
export const starsFor = (score: number) => (score >= 90 ? 3 : score >= 60 ? 2 : score >= 25 ? 1 : 0);
