import { blip } from "./ambient";
import type { CarKind, ShipKind, TrainKind } from "./rides";

const chord = (notes: number[], seconds: number, gain = 0.045, when = 0) => notes.forEach((f) => blip(f, seconds, { type: "sawtooth", gain: gain / Math.sqrt(notes.length), when }));

/** Everything that hoots, in its own voice. */
export function honk(kind: CarKind | TrainKind | ShipKind) {
  switch (kind) {
    case "bus":
    case "truck":
      return chord([185, 233], 0.7);
    case "police":
      for (let i = 0; i < 4; i++) blip(620, 0.32, { to: i % 2 ? 620 : 1180, when: i * 0.3, type: "triangle", gain: 0.06 });
      return;
    case "fire":
      for (let i = 0; i < 4; i++) chord([i % 2 ? 466 : 370], 0.36, 0.04, i * 0.34);
      return;
    case "ktx":
    case "metro":
    case "regular":
      return chord([311, 370, 466], 0.9);
    case "freight":
      return chord([220, 277, 330], 1.2);
    case "steam":
    case "tour":
      for (const [when, s] of [[0, 0.35], [0.45, 1.1]]) for (const f of [523, 659, 784]) blip(f * 0.97, s, { to: f, when, type: "triangle", gain: 0.035 });
      return;
    case "ferry":
    case "cruise":
      return chord([82, 110, 165], 1.9, 0.07);
    case "tug":
      return chord([147, 196], 0.8, 0.055);
    case "pirate":
    case "yacht":
      // a ship's bell, struck twice
      for (const when of [0, 0.32]) for (const [f, g] of [[1180, 0.05], [2790, 0.02]]) blip(f, 1.1, { when, type: "sine", gain: g });
      return;
    default:
      return chord(kind === "sports" ? [440, 554] : [392, 494], 0.4);
  }
}
