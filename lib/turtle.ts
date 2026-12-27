/**
 * The drawing studio of the coding hall: what a turtle drawing is made of, and the pictures to draw.
 * No imports, so scripts/turtle.test.mjs can run it against the real Python.
 */

/**
 * One thing the turtle does. A pair moves it there (0,0 is the middle, y goes up); the rest are a letter and its value:
 * h heading · u/d pen up/down · c pen colour · w pen width · f/F start/finish a filled shape · o dot · m stamp · t text ·
 * x/s hide/show · r wipe · b background.
 */
export type Op = [number, number] | string;

/** Half the width of the paper. */
export const PAPER = 200;

/** The same few turtle commands in TypeScript, for the outlines to trace and the plaza's own pictures. */
export class Pen {
  ops: Op[] = [];
  private x = 0;
  private y = 0;
  private h = 0;
  goto(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.ops.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
    return this;
  }
  fd(d: number) {
    const a = (this.h * Math.PI) / 180;
    return this.goto(this.x + d * Math.cos(a), this.y + d * Math.sin(a));
  }
  lt(a: number) {
    this.h += a;
    this.ops.push(`h${Math.round(this.h * 10) / 10}`);
    return this;
  }
  rt(a: number) {
    return this.lt(-a);
  }
  /** Same corners as Python's turtle.circle. */
  circle(r: number) {
    const steps = 1 + Math.floor(Math.min(11 + Math.abs(r) / 6, 59));
    const w = 360 / steps;
    const l = 2 * r * Math.sin((w / 2) * (Math.PI / 180));
    this.h += w / 2;
    for (let i = 0; i < steps; i++) this.fd(l).lt(w);
    this.h -= w / 2;
    return this;
  }
  up() {
    this.ops.push("u");
    return this;
  }
  down() {
    this.ops.push("d");
    return this;
  }
  color(c: string) {
    this.ops.push(`c${c}`);
    return this;
  }
  width(w: number) {
    this.ops.push(`w${w}`);
    return this;
  }
  fill(c: string, shape: () => void) {
    this.ops.push("f");
    shape();
    this.ops.push(`F${c}`);
    return this;
  }
  paper(c: string) {
    this.ops.unshift(`b${c}`);
    return this;
  }
  hide() {
    this.ops.push("x");
    return this;
  }
}
const times = (n: number, f: (i: number) => void) => {
  for (let i = 0; i < n; i++) f(i);
};
const draw = (f: (t: Pen) => void): Op[] => {
  const t = new Pen();
  f(t);
  return t.ops;
};

// ── comparing two drawings ───────────────────────────────────────────────
export type Stroke = [x1: number, y1: number, x2: number, y2: number];

/** Everything the pen left on the paper. */
export function strokesOf(ops: Op[]): { strokes: Stroke[]; colors: Set<string>; fills: number } {
  let [x, y, pen, color] = [0, 0, true, "black"];
  let strokes: Stroke[] = [];
  let colors = new Set<string>();
  let fills = 0;
  for (const op of ops) {
    if (typeof op !== "string") {
      if (pen && (op[0] !== x || op[1] !== y)) {
        strokes.push([x, y, op[0], op[1]]);
        colors.add(color);
      }
      [x, y] = op;
    } else if (op === "u") pen = false;
    else if (op === "d") pen = true;
    else if (op[0] === "c") color = op.slice(1);
    else if (op[0] === "F") fills++;
    else if (op === "r") [strokes, colors, fills] = [[], new Set(), 0];
  }
  return { strokes, colors, fills };
}

const GAP = 4;
const NEAR = 7;
function dots(strokes: Stroke[]): [number, number][] {
  const seen = new Set<string>();
  const out: [number, number][] = [];
  for (const [x1, y1, x2, y2] of strokes) {
    const n = Math.min(2000, Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / GAP)));
    for (let i = 0; i <= n; i++) {
      const x = x1 + ((x2 - x1) * i) / n;
      const y = y1 + ((y2 - y1) * i) / n;
      const key = `${Math.round(x / 2)},${Math.round(y / 2)}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push([x, y]);
      }
    }
  }
  return out;
}
/** Share of the dots of `a` that no dot of `b` is near. */
function away(a: [number, number][], b: [number, number][]) {
  if (!a.length) return 0;
  const cells = new Map<string, [number, number][]>();
  const cell = (v: number) => Math.floor(v / NEAR);
  for (const p of b) {
    const k = `${cell(p[0])},${cell(p[1])}`;
    cells.set(k, [...(cells.get(k) ?? []), p]);
  }
  const lone = a.filter(([x, y]) => {
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) if (cells.get(`${cell(x) + i},${cell(y) + j}`)?.some(([u, v]) => Math.hypot(u - x, v - y) <= NEAR)) return false;
    return true;
  });
  return lone.length / a.length;
}

export type Mission = {
  id: string;
  title: string;
  goal: string;
  /** The new command, in one line. */
  teach: string;
  starter: string;
  hint: string;
  answer: string;
  target: Op[];
  need?: { colors?: number; fills?: number; uses?: "for" | "def"; lines?: number };
};

const HEAD = "import turtle\nt = turtle.Turtle()\n\n";
/** Lines that do something: not blank, not a comment, not the two at the top. */
export const codeLines = (code: string) =>
  code.split("\n").filter((l) => l.trim() && !/^\s*#/.test(l) && !/^\s*(import|from)\b/.test(l) && !/=\s*turtle\.Turtle\(\)/.test(l)).length;

/** Null: done. Otherwise what is still missing, in words. */
export function missing(m: Mission, code: string, ops: Op[]): string | null {
  const mine = strokesOf(ops);
  if (!mine.strokes.length) return "아직 그은 선이 없어요. 거북이를 앞으로 움직여 보세요.";
  const goal = dots(strokesOf(m.target).strokes);
  const got = dots(mine.strokes);
  if (away(got, goal) > 0.02) return "점선에서 벗어난 선이 있어요. 거리와 각도를 다시 살펴보세요.";
  if (away(goal, got) > 0.02) return "아직 그리지 않은 점선이 남아 있어요.";
  const { colors, fills, uses, lines } = m.need ?? {};
  if (colors && mine.colors.size < colors) return `그림은 맞았어요! 이제 색을 ${colors}가지 넘게 써 보세요. 지금은 ${mine.colors.size}가지예요.`;
  if (fills && mine.fills < fills) return `선은 맞았어요! begin_fill()과 end_fill()로 ${fills > 1 ? `${fills}곳을` : "안을"} 색칠해 보세요.`;
  if (uses && !new RegExp(`^\\s*${uses}\\b`, "m").test(code)) return `그림은 맞았어요! 이번에는 ${uses === "for" ? "for 반복문" : "def 함수"}로 그려 보세요.`;
  if (lines && codeLines(code) > lines) return `그림은 맞았어요! ${lines}줄 안으로 줄여 보세요. 지금은 ${codeLines(code)}줄이에요.`;
  return null;
}

const poly = (t: Pen, n: number, d: number, turn = 360 / n) => times(n, () => t.fd(d).lt(turn));

export const TURTLE_MISSIONS: Mission[] = [
  {
    id: "line",
    title: "첫 선",
    goal: "거북이를 앞으로 150만큼 보내 보세요",
    teach: "t.forward(숫자)는 그만큼 앞으로 가며 선을 그어요.",
    starter: `${HEAD}t.forward(50)\n`,
    hint: "괄호 안의 50을 150으로 바꿔요.",
    answer: `${HEAD}t.forward(150)\n`,
    target: draw((t) => t.fd(150)),
  },
  {
    id: "corner",
    title: "모퉁이 돌기",
    goal: "앞으로 120, 왼쪽으로 돌아 다시 120을 가 보세요",
    teach: "t.left(90)은 제자리에서 왼쪽으로 90도, t.right(90)은 오른쪽으로 90도 돌아요.",
    starter: `${HEAD}t.forward(120)\n\n`,
    hint: "t.left(90) 다음 줄에 t.forward(120)을 한 번 더 써요.",
    answer: `${HEAD}t.forward(120)\nt.left(90)\nt.forward(120)\n`,
    target: draw((t) => t.fd(120).lt(90).fd(120)),
  },
  {
    id: "square",
    title: "네모",
    goal: "for 반복문으로 한 변이 120인 네모를 그려 보세요",
    teach: "for i in range(4): 아래에 들여 쓴 줄은 네 번 되풀이돼요.",
    starter: `${HEAD}for i in range(4):\n    t.forward(120)\n`,
    hint: "앞으로 간 다음 왼쪽으로 90도 돌아야 모서리가 생겨요. t.left(90)도 네 칸 들여 써요.",
    answer: `${HEAD}for i in range(4):\n    t.forward(120)\n    t.left(90)\n`,
    target: draw((t) => poly(t, 4, 120)),
    need: { uses: "for", lines: 4 },
  },
  {
    id: "triangle",
    title: "세모",
    goal: "한 변이 150인 세모를 그려 보세요",
    teach: "한 바퀴는 360도예요. 모서리가 세 개면 한 번에 360 나누기 3만큼 돌아요.",
    starter: `${HEAD}for i in range(4):\n    t.forward(150)\n    t.left(90)\n`,
    hint: "range(3)으로 세 번만, 한 번에 120도씩 돌아요.",
    answer: `${HEAD}for i in range(3):\n    t.forward(150)\n    t.left(120)\n`,
    target: draw((t) => poly(t, 3, 150)),
    need: { uses: "for" },
  },
  {
    id: "star",
    title: "별",
    goal: "한 번에 144도씩 돌아 별을 그려 보세요",
    teach: "144도씩 다섯 번 돌면 두 바퀴를 돌아 제자리로 와요. 그 길이 별이에요.",
    starter: `${HEAD}t.color("gold")\nt.pensize(5)\n\n`,
    hint: "for i in range(5): 아래에 t.forward(150)과 t.left(144)를 써요.",
    answer: `${HEAD}t.color("gold")\nt.pensize(5)\n\nfor i in range(5):\n    t.forward(150)\n    t.left(144)\n`,
    target: draw((t) => poly(t, 5, 150, 144)),
    need: { uses: "for" },
  },
  {
    id: "stairs",
    title: "계단",
    goal: "높이가 30인 계단 네 칸을 올라가 보세요",
    teach: "왼쪽으로 돌았다가 오른쪽으로 돌면 다시 처음 보던 쪽을 봐요.",
    starter: `${HEAD}for i in range(4):\n    t.forward(30)\n    t.left(90)\n`,
    hint: "올라간 다음에는 t.right(90)으로 다시 앞을 봐요.",
    answer: `${HEAD}for i in range(4):\n    t.forward(30)\n    t.left(90)\n    t.forward(30)\n    t.right(90)\n`,
    target: draw((t) => times(4, () => t.fd(30).lt(90).fd(30).rt(90))),
    need: { uses: "for" },
  },
  {
    id: "house",
    title: "색칠한 집",
    goal: "벽과 지붕을 그리고 안을 색칠해 보세요",
    teach: "t.begin_fill()과 t.end_fill() 사이에 그린 모양은 안이 색칠돼요.",
    starter: `${HEAD}# 벽\nt.color("sienna", "wheat")\nt.begin_fill()\nfor i in range(4):\n    t.forward(100)\n    t.left(90)\nt.end_fill()\n\n# 지붕이 시작되는 곳으로\nt.goto(0, 100)\n\n`,
    hint: "세모처럼 for i in range(3): 으로 t.forward(100), t.left(120)을 해요. 앞뒤에 begin_fill과 end_fill을 써요.",
    answer: `${HEAD}t.color("sienna", "wheat")\nt.begin_fill()\nfor i in range(4):\n    t.forward(100)\n    t.left(90)\nt.end_fill()\n\nt.goto(0, 100)\nt.color("firebrick")\nt.begin_fill()\nfor i in range(3):\n    t.forward(100)\n    t.left(120)\nt.end_fill()\n`,
    target: draw((t) => {
      poly(t, 4, 100);
      t.goto(0, 100);
      poly(t, 3, 100);
    }),
    need: { fills: 2 },
  },
  {
    id: "apart",
    title: "떨어진 원 세 개",
    goal: "펜을 들고 옮겨 가며 원 세 개를 나란히 그려 보세요",
    teach: "t.circle(30)은 반지름 30인 원이에요. t.penup()은 펜 들기, t.pendown()은 펜 내리기예요.",
    starter: `${HEAD}for i in range(3):\n    t.circle(30)\n    t.forward(80)\n`,
    hint: "forward 앞에 t.penup(), 뒤에 t.pendown()을 넣어요.",
    answer: `${HEAD}for i in range(3):\n    t.circle(30)\n    t.penup()\n    t.forward(80)\n    t.pendown()\n`,
    target: draw((t) => times(3, () => t.circle(30).up().fd(80).down())),
  },
  {
    id: "squares",
    title: "함수로 네모 셋",
    goal: "네모 그리는 함수를 만들어 40, 80, 120 크기로 불러 보세요",
    teach: "def square(size): 로 만든 함수는 크기만 바꿔 여러 번 부를 수 있어요.",
    starter: `${HEAD}def square(size):\n    for i in range(4):\n        t.forward(size)\n        t.left(90)\n\nsquare(40)\n`,
    hint: "square(80)과 square(120)을 아래에 더 써요.",
    answer: `${HEAD}def square(size):\n    for i in range(4):\n        t.forward(size)\n        t.left(90)\n\nfor size in [40, 80, 120]:\n    square(size)\n`,
    target: draw((t) => [40, 80, 120].forEach((d) => poly(t, 4, d))),
    need: { uses: "def" },
  },
  {
    id: "flower",
    title: "원으로 만든 꽃",
    goal: "원 여섯 개를 돌려 그려 색이 세 가지 넘는 꽃을 만들어 보세요",
    teach: "리스트에 색을 담고 colors[i % 3]으로 하나씩 돌아가며 꺼내요. %는 나눈 나머지예요.",
    starter: `${HEAD}colors = ["crimson", "orange", "purple"]\nt.pensize(3)\n\nfor i in range(6):\n    t.circle(60)\n`,
    hint: "원을 그리기 전에 t.color(colors[i % 3]), 그린 다음에 t.left(60)을 넣어요.",
    answer: `${HEAD}colors = ["crimson", "orange", "purple"]\nt.pensize(3)\n\nfor i in range(6):\n    t.color(colors[i % 3])\n    t.circle(60)\n    t.left(60)\n`,
    target: draw((t) => times(6, () => t.circle(60).lt(60))),
    need: { colors: 3, uses: "for" },
  },
  {
    id: "spiral",
    title: "소용돌이",
    goal: "갈수록 길어지는 선 40개로 소용돌이를 그려 보세요",
    teach: "i는 0, 1, 2로 커져요. t.forward(i * 5)라고 쓰면 갈수록 멀리 가요.",
    starter: `${HEAD}for i in range(40):\n    t.forward(100)\n    t.left(90)\n`,
    hint: "t.forward(100)을 t.forward(i * 5)로 바꿔요.",
    answer: `${HEAD}for i in range(40):\n    t.forward(i * 5)\n    t.left(90)\n`,
    target: draw((t) => times(40, (i) => t.fd(i * 5).lt(90))),
    need: { uses: "for" },
  },
  {
    id: "snow",
    title: "눈꽃",
    goal: "반복 안에 반복을 넣어 가지가 여섯 개인 눈꽃을 그려 보세요",
    teach: "t.backward(숫자)는 뒤로 가요. 가지를 긋고 되돌아오면 다음 가지를 그릴 수 있어요.",
    starter: `${HEAD}t.color("steelblue")\nt.pensize(3)\n\nfor i in range(6):\n    for k in range(3):\n        t.forward(40)\n        # 왼쪽 45도로 작은 가지 20\n        t.left(45)\n        t.forward(20)\n        t.backward(20)\n        t.right(45)\n        # 오른쪽 45도로도 작은 가지 20\n\n    t.backward(120)\n    t.left(60)\n`,
    hint: "빈 줄에 t.right(45), t.forward(20), t.backward(20), t.left(45)를 여덟 칸 들여 써요.",
    answer: `${HEAD}t.color("steelblue")\nt.pensize(3)\n\nfor i in range(6):\n    for k in range(3):\n        t.forward(40)\n        for a in [45, -45]:\n            t.left(a)\n            t.forward(20)\n            t.backward(20)\n            t.right(a)\n    t.backward(120)\n    t.left(60)\n`,
    target: draw(snowflake),
    need: { uses: "for" },
  },
];

function snowflake(t: Pen) {
  times(6, () => {
    times(3, () => {
      t.fd(40);
      for (const a of [45, -45]) t.lt(a).fd(20).fd(-20).rt(a);
    });
    t.fd(-120).lt(60);
  });
}

function branch(t: Pen, size: number) {
  if (size < 12) return;
  t.color(size < 30 ? "seagreen" : "sienna").width(size / 9).fd(size).lt(28);
  branch(t, size * 0.74);
  t.rt(56);
  branch(t, size * 0.74);
  t.lt(28).up().fd(-size).down();
}

const RAINBOW = ["crimson", "darkorange", "gold", "seagreen", "royalblue", "purple"];

/** Finished pictures: something to change in the free studio, and what the plaza turtle draws until you hang up your own. */
export const SAMPLES: { id: string; title: string; code: string; ops: Op[] }[] = [
  {
    id: "rainbow",
    title: "무지개 소용돌이",
    code: `import turtle\nt = turtle.Turtle()\n\ncolors = ["crimson", "darkorange", "gold", "seagreen", "royalblue", "purple"]\nt.pensize(3)\n\nfor i in range(90):\n    t.color(colors[i % 6])\n    t.forward(i * 2)\n    t.left(59)\n`,
    ops: draw((t) => {
      t.width(3);
      times(90, (i) => t.color(RAINBOW[i % 6]).fd(i * 2).lt(59));
    }),
  },
  {
    id: "sunflower",
    title: "해바라기",
    code: `import turtle\nt = turtle.Turtle()\n\nt.color("darkorange", "gold")\nt.pensize(3)\n\nfor i in range(12):\n    t.begin_fill()\n    t.circle(75)\n    t.end_fill()\n    t.left(30)\n\nt.dot(90, "saddlebrown")\nt.hideturtle()\n`,
    ops: draw((t) => {
      t.color("darkorange").width(3);
      times(12, () => t.fill("gold", () => t.circle(75)).lt(30));
      t.ops.push("o90|saddlebrown");
      t.hide();
    }),
  },
  {
    id: "snowy",
    title: "밤하늘 눈꽃",
    code: `import turtle\nt = turtle.Turtle()\nturtle.bgcolor("midnightblue")\n\nt.color("lightcyan")\nt.pensize(4)\n\nfor i in range(6):\n    for k in range(3):\n        t.forward(40)\n        for a in [45, -45]:\n            t.left(a)\n            t.forward(20)\n            t.backward(20)\n            t.right(a)\n    t.backward(120)\n    t.left(60)\n`,
    ops: draw((t) => {
      t.color("lightcyan").width(4);
      snowflake(t);
      t.paper("midnightblue");
    }),
  },
  {
    id: "tree",
    title: "가지 뻗는 나무",
    code: `import turtle\nt = turtle.Turtle()\n\ndef branch(size):\n    if size < 12:\n        return\n    t.color("seagreen" if size < 30 else "sienna")\n    t.pensize(size / 9)\n    t.forward(size)\n    t.left(28)\n    branch(size * 0.74)\n    t.right(56)\n    branch(size * 0.74)\n    t.left(28)\n    t.penup()\n    t.backward(size)\n    t.pendown()\n\nt.penup()\nt.goto(0, -150)\nt.pendown()\nt.left(90)\nbranch(85)\n`,
    ops: draw((t) => {
      t.up().goto(0, -150).down().lt(90);
      branch(t, 85);
    }),
  },
];

export const TURTLE_REWARD = 10;
export const TURTLE_BONUS = 50;
export const missionReady = (i: number, done: string[]) => i === 0 || done.includes(TURTLE_MISSIONS[i].id) || done.includes(TURTLE_MISSIONS[i - 1].id);
