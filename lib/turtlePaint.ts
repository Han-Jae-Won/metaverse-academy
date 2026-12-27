import { PAPER, type Op } from "./turtle";

/** Side of the square paper in turtle steps, with a small margin round the usual ±200. */
export const PAPER_SIDE = PAPER * 2.1;

type Line = { x1: number; y1: number; x2: number; y2: number; color: string; width: number };

/**
 * Paints a turtle drawing onto a canvas a little at a time, so you can watch it being drawn.
 * The canvas may be any size. The turtle itself is not painted: read x, y, heading and shown, and put one there.
 */
export class TurtlePainter {
  x = 0;
  y = 0;
  heading = 0;
  shown = true;
  private at = 0;
  private pen = true;
  private color = "black";
  private width = 1;
  private bg = "#ffffff";
  /** Corners and lines since begin_fill. */
  private shape: { points: [number, number][]; lines: Line[] } | null = null;
  /** Length of the whole drawing, for choosing a speed. */
  readonly length: number;

  constructor(
    private g: CanvasRenderingContext2D,
    private ops: Op[],
  ) {
    let [x, y, h, sum] = [0, 0, 0, 0];
    for (const op of ops) {
      if (typeof op !== "string") {
        sum += Math.hypot(op[0] - x, op[1] - y);
        [x, y] = op;
      } else if (op[0] === "h") {
        sum += turnCost(+op.slice(1) - h);
        h = +op.slice(1);
      }
    }
    this.length = sum;
    this.wipe();
  }

  get done() {
    return this.at >= this.ops.length;
  }

  /** Walks this many steps further. */
  walk(steps: number) {
    let left = steps;
    while (left > 0 && !this.done) {
      const op = this.ops[this.at];
      if (typeof op !== "string") {
        const d = Math.hypot(op[0] - this.x, op[1] - this.y);
        const k = d <= left ? 1 : left / d;
        const [nx, ny] = [this.x + (op[0] - this.x) * k, this.y + (op[1] - this.y) * k];
        if (this.pen && d > 0) {
          const line = { x1: this.x, y1: this.y, x2: nx, y2: ny, color: this.color, width: this.width };
          this.stroke(line);
          this.shape?.lines.push(line);
        }
        this.x = nx;
        this.y = ny;
        left -= d;
        if (k < 1) return;
        this.shape?.points.push([nx, ny]);
      } else if (op[0] === "h") {
        const turn = +op.slice(1) - this.heading;
        const cost = turnCost(turn);
        if (cost > left) {
          this.heading += (turn * left) / cost;
          return;
        }
        this.heading += turn;
        left -= cost;
      } else this.mark(op);
      this.at++;
    }
  }

  finish() {
    this.walk(Infinity);
  }

  private mark(op: string) {
    const v = op.slice(1);
    const g = this.g;
    switch (op[0]) {
      case "u":
        this.pen = false;
        break;
      case "d":
        this.pen = true;
        break;
      case "c":
        this.color = v;
        break;
      case "w":
        this.width = +v;
        break;
      case "x":
        this.shown = false;
        break;
      case "s":
        this.shown = true;
        break;
      case "b":
        this.bg = v;
        this.wipe();
        break;
      case "r":
        this.wipe();
        break;
      case "f":
        this.shape = { points: [[this.x, this.y]], lines: [] };
        break;
      case "F": {
        const s = this.shape;
        this.shape = null;
        if (!s || s.points.length < 3) break;
        this.onPaper(() => {
          g.fillStyle = v;
          g.beginPath();
          s.points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.fill("evenodd");
        });
        // the colour goes under the outline, as in Python
        s.lines.forEach((l) => this.stroke(l));
        break;
      }
      case "o": {
        const [size, color] = v.split("|");
        this.onPaper(() => {
          g.fillStyle = color;
          g.beginPath();
          g.arc(this.x, this.y, +size / 2, 0, Math.PI * 2);
          g.fill();
        });
        break;
      }
      case "m":
        this.onPaper(() => {
          g.translate(this.x, this.y);
          g.rotate((this.heading * Math.PI) / 180);
          g.fillStyle = v;
          g.beginPath();
          g.moveTo(10, 0);
          g.lineTo(-7, 7);
          g.lineTo(-4, 0);
          g.lineTo(-7, -7);
          g.fill();
        });
        break;
      case "t": {
        const [size, align, ...text] = v.split("|");
        this.onPaper(() => {
          g.translate(this.x, this.y);
          g.scale(1, -1);
          // Python counts text in points
          g.font = `${(+size * 4) / 3}px Pretendard, sans-serif`;
          g.textAlign = align as CanvasTextAlign;
          g.fillStyle = this.color;
          g.fillText(text.join("|"), 0, 0);
        });
      }
    }
  }

  private wipe() {
    const { canvas } = this.g;
    this.g.fillStyle = this.bg;
    this.g.fillRect(0, 0, canvas.width, canvas.height);
  }

  private stroke(l: Line) {
    this.onPaper((g) => {
      g.strokeStyle = l.color;
      g.lineWidth = l.width;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(l.x1, l.y1);
      g.lineTo(l.x2, l.y2);
      g.stroke();
    });
  }

  private onPaper(f: (g: CanvasRenderingContext2D) => void) {
    const { g } = this;
    const k = g.canvas.width / PAPER_SIDE;
    g.save();
    g.setTransform(k, 0, 0, -k, g.canvas.width / 2, g.canvas.height / 2);
    f(g);
    g.restore();
  }
}

/** Turning takes a moment too, or corners would look like jumps. */
const turnCost = (deg: number) => Math.min(60, Math.abs(deg) * 0.25);
