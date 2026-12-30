/** Small repeatable noise for shaping rocks and mountains. */
const hash = (i: number, j: number) => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Smooth value noise, 0..1. */
export function valueNoise(x: number, y: number) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [x - i, y - j].map((f) => f * f * (3 - 2 * f));
  const a = hash(i, j) + (hash(i + 1, j) - hash(i, j)) * u;
  const b = hash(i, j + 1) + (hash(i + 1, j + 1) - hash(i, j + 1)) * u;
  return a + (b - a) * v;
}

/** Sharp crests with valleys between them, 0..1. */
export function ridged(x: number, y: number) {
  let sum = 0;
  let amp = 0.55;
  for (let k = 0; k < 4; k++) {
    sum += amp * (1 - Math.abs(2 * valueNoise(x, y) - 1));
    x = x * 2.1 + 5.2;
    y = y * 2.1 + 1.3;
    amp *= 0.5;
  }
  return Math.min(1, sum);
}
