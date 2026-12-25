/** Rules of the plaza band: instruments, tunes, timing and what may arrive from other players. Nothing here touches the browser. */

/** Middle of the stage: north-east of the fountain, where no hall has a building or a pen. */
export const BAND_POS: [number, number] = [7, -15];

export type InstrumentId = "xylophone" | "piano" | "drum" | "guitar" | "flute" | "trumpet" | "gayageum";
/** `octave` moves the eight keys up or down from middle C. Price 0 is free for everyone. */
export type Instrument = { id: InstrumentId; name: string; emoji: string; price: number; octave: number };
export const INSTRUMENTS: Instrument[] = [
  { id: "xylophone", name: "실로폰", emoji: "🎶", price: 0, octave: 1 },
  { id: "piano", name: "피아노", emoji: "🎹", price: 0, octave: 0 },
  { id: "drum", name: "북", emoji: "🥁", price: 0, octave: 0 },
  { id: "guitar", name: "기타", emoji: "🎸", price: 50, octave: -1 },
  { id: "flute", name: "플루트", emoji: "🪈", price: 70, octave: 1 },
  { id: "trumpet", name: "트럼펫", emoji: "🎺", price: 90, octave: 0 },
  { id: "gayageum", name: "가야금", emoji: "🪕", price: 120, octave: 0 },
];
export const instrumentOf = (id: string): Instrument | undefined => INSTRUMENTS.find((i) => i.id === id);
/** What a bought instrument is called in the list of owned things. */
export const itemId = (id: InstrumentId) => `inst-${id}`;
export const canPlay = (i: Instrument, owned: string[]) => i.price === 0 || owned.includes(itemId(i.id));

/** Shown over your head to everyone else, and how they know which instrument to draw. */
export const bandStatus = (id: InstrumentId) => `${instrumentOf(id)!.emoji} ${instrumentOf(id)!.name} 연주 중`;
export const bandOf = (status?: string): InstrumentId | null => (status && INSTRUMENTS.find((i) => bandStatus(i.id) === status)?.id) || null;

export const KEYS = 8;
export const NOTE_NAMES = ["도", "레", "미", "파", "솔", "라", "시", "도"];
export const DRUM_NAMES = ["쿵", "딱", "치", "챙", "둥", "동", "짝", "찰랑"];
/** One colour per key, the same on the buttons and on the notes that float up. */
export const KEY_COLORS = ["#d2493f", "#d9772b", "#c99a1a", "#4d9a4c", "#2f8f94", "#3f74bd", "#7a5bb5", "#b84a86"];
const SCALE = [0, 2, 4, 5, 7, 9, 11, 12];
export const freqOf = (inst: InstrumentId, key: number) => 261.626 * 2 ** (SCALE[key] / 12 + instrumentOf(inst)!.octave);

/** Tunes to follow, as key numbers 1 to 8, one phrase per word. The next key lights up and waits, so there is no wrong moment. */
export type Song = { id: string; name: string; phrases: string[] };
export const SONGS: Song[] = [
  { id: "plane", name: "비행기", phrases: ["3212333", "222355", "3212333", "22321"] },
  { id: "star", name: "작은 별", phrases: ["1155665", "4433221", "5544332", "5544332", "1155665", "4433221"] },
  { id: "butterfly", name: "나비야", phrases: ["533422", "1234555", "5333422", "1355333", "2222234", "3333345", "533422", "1355333"] },
  { id: "row", name: "노를 저어라", phrases: ["11123", "32345", "888555333111", "54321"] },
  { id: "joy", name: "환희의 송가", phrases: ["33455432", "1123322", "33455432", "1123211"] },
];
export const keysOf = (s: Song) => [...s.phrases.join("")].map((c) => Number(c) - 1);
/** The phrase being played, and how far into it. */
export function phraseAt(s: Song, step: number): { index: number; from: number } {
  let from = 0;
  for (let index = 0; index < s.phrases.length; index++) {
    if (step < from + s.phrases[index].length) return { index, from };
    from += s.phrases[index].length;
  }
  return { index: s.phrases.length - 1, from: from - s.phrases[s.phrases.length - 1].length };
}

// ── the beat ─────────────────────────────────────────────────────────────
/** Everyone's backing band follows the clock on the wall, so friends hear the same beat without a server. */
export const EIGHTH_MS = 300;
/** Bass note of each bar, in half steps from C: C, A minor, F, G. */
export const BARS = [
  { root: 0, chord: [0, 4, 7] },
  { root: -3, chord: [-3, 0, 4] },
  { root: -7, chord: [-7, -3, 0] },
  { root: -5, chord: [-5, -1, 2] },
];
export const stepAt = (now: number) => Math.floor(now / EIGHTH_MS);
/** Milliseconds until the next half of an eighth: a friend's note arrives a little late, so it waits for the beat. */
export function toBeat(now: number) {
  const grid = EIGHTH_MS / 2;
  return (grid - (now % grid)) % grid;
}

// ── sending ──────────────────────────────────────────────────────────────
/** Notes travel in small bundles: [key, milliseconds after the first one]. */
export type NoteBundle = [number, number][];
export const BUNDLE_MS = 120;
const MAX_BUNDLE = 12;
/** Notes a friend may make in a second. More than that is dropped, so nobody can flood the plaza. */
export const MAX_PER_SECOND = 24;

/** Checks what another browser sent. Anything odd is left out. */
export function readNotes(raw: unknown): NoteBundle {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, MAX_BUNDLE)
    .filter((n): n is [number, number] => Array.isArray(n) && Number.isInteger(n[0]) && n[0] >= 0 && n[0] < KEYS && Number.isFinite(n[1]) && n[1] >= 0 && n[1] <= 400)
    .map(([k, t]) => [k, t]);
}

/** Lets `n` more notes through if there is room in the last second. */
export function rateLimit(times: number[], now: number, n: number) {
  while (times.length && now - times[0] >= 1000) times.shift();
  const ok = Math.max(0, Math.min(n, MAX_PER_SECOND - times.length));
  for (let i = 0; i < ok; i++) times.push(now);
  return ok;
}

/** How loud the stage is from a distance: full on the plaza, silent from the promenade on. */
export const loudness = (distance: number) => Math.max(0, Math.min(1, (34 - distance) / 22));

/** Playing together: both of you made at least this many notes within the last seconds. */
export const JAM = { notes: 4, ms: 10_000 };
export const isJam = (mine: number[], theirs: number[], now: number) => [mine, theirs].every((l) => l.filter((t) => now - t < JAM.ms).length >= JAM.notes);
