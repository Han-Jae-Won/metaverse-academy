import type { CourseId } from "../courses";
import type { HallId } from "../halls";
import type { Moods } from "../moods";
import type { RoomLayout, RoomStyle } from "../room";
import type { HatId, Look } from "../shop";

/**
 * Everything the main store keeps, in three groups. They are stored together under one key (lib/store.ts), side by side,
 * exactly as before they were split: never rename a field or the key, people's progress is filed under them.
 */
export type Certificate = { courseId: CourseId; issuedAt: string; serial: string; score: number };
export type JournalEntry = { date: string; items: string[] };

/** What was learned and done. Changed only by learning.ts. */
export type Learning = {
  completedLessons: Record<string, true>;
  finalScores: Partial<Record<CourseId, number>>; // best score (0..1)
  certificates: Partial<Record<CourseId, Certificate>>;
  bestScores: Record<string, number>;
  lastHall: HallId | null;
  stamps: string[];
  /** Animals recorded in the zoo guide. */
  animals: string[];
  /** Days (YYYY-MM-DD) with a finished meditation, and total minutes. */
  meditation: { days: string[]; minutes: number };
  journal: JournalEntry[];
  /** The weather in your heart by day. Never leaves the device. */
  moods: Moods;
  studyMinutes: number;
  studySessions: number;
  oxWins: number;
  guestbookDay: string | null;
};

/** Coins and what they bought. Changed only by wallet.ts. */
export type Money = {
  coins: number;
  owned: string[]; // shop item ids
};

/** Name, looks and room. Changed only by style.ts. */
export type Style = {
  name: string;
  isGuest: boolean;
  bodyColor: string;
  hat: HatId;
  /** Outfit, accessory, pet and ride paint from the shop. */
  look: Look;
  roomItems: string[]; // things standing in "내 방" (e.g. "plant", "lamp"); see lib/room.ts
  roomLayout: RoomLayout;
  roomStyle: RoomStyle;
};

export type Saved = Learning & Money & Style;

export const NEW_LEARNING: Learning = {
  completedLessons: {},
  finalScores: {},
  certificates: {},
  bestScores: {},
  lastHall: null,
  stamps: [],
  animals: [],
  meditation: { days: [], minutes: 0 },
  journal: [],
  moods: {},
  studyMinutes: 0,
  studySessions: 0,
  oxWins: 0,
  guestbookDay: null,
};

export const NEW_MONEY: Money = { coins: 0, owned: [] };

export const NEW_STYLE: Style = {
  name: "",
  isGuest: false,
  bodyColor: "#60a5fa",
  hat: "none",
  look: {},
  roomItems: [],
  roomLayout: {},
  roomStyle: {},
};

export const NEW_SAVE: Saved = { ...NEW_STYLE, ...NEW_MONEY, ...NEW_LEARNING };

/** The part of the store's state that is written to the browser. */
export function savedPart(state: Saved): Saved {
  return Object.fromEntries((Object.keys(NEW_SAVE) as (keyof Saved)[]).map((k) => [k, state[k]])) as Saved;
}
