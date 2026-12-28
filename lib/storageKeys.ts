/**
 * Single catalog of every browser storage key used in metaverse-academy.
 * Never rename an existing key: people's saved progress, settings, and albums live under them.
 */
export const STORAGE_KEYS = {
  // Account-synced Zustand stores (mirrored in lib/account/sections.ts)
  main: "metaverse-academy-v1",
  adventure: "metaverse-academy-adventure-v1",
  retention: "metaverse-academy-retention-v1",
  invite: "metaverse-academy-invite-v1",
  review: "metaverse-academy-review-v1",
  fishing: "metaverse-academy-fishing-v1",
  leisure: "metaverse-academy-leisure-v1",
  retro: "metaverse-academy-retro-v1",
  books: "metaverse-academy-books-v1",
  pizza: "metaverse-academy-pizza-v1",
  lab: "metaverse-academy-lab-v1",
  sea: "metaverse-academy-sea-v1",
  band: "metaverse-academy-band-v1",
  story: "metaverse-academy-story-v1",
  life: "metaverse-academy-life-v1",
  zooNotes: "metaverse-academy-zoo-notes-v1",
  mind: "metaverse-academy-mind-v1",
  train: "metaverse-academy-train-v1",
  festival: "metaverse-academy-festival-v1",
  dino: "metaverse-academy-dino-v1",
  cook: "metaverse-academy-cook-v1",
  library: "metaverse-academy-library-v1",
  econ: "metaverse-academy-econ-v1",
  newsroom: "metaverse-academy-newsroom-v1",
  tour: "metaverse-academy-tour-v1",
  history: "metaverse-academy-history-v1",
  ai: "metaverse-academy-ai-v1",
  math: "metaverse-academy-math-v1",
  code: "metaverse-academy-code-v1",
  trivia: "metaverse-academy-trivia-v1",
  extras: "metaverse-academy-extras-v1",

  // Device-only Zustand stores
  account: "metaverse-academy-account-v1",
  rides: "metaverse-academy-rides-v1",
  plazaDrawing: "metaverse-academy-plaza-drawing-v1",
  listen: "metaverse-academy-listen-v1",
  viewSettings: "metaverse-academy-view-settings-v1",

  // Standalone localStorage keys
  guestbookLikes: "metaverse-academy-guestbook-likes",
  graphics: "metaverse-academy-graphics",
  engine: "metaverse-academy-engine",
  arrival: "metaverse-academy-arrival",
  ran: "metaverse-academy-ran",
  firstVisit: "metaverse-academy-first-visit-v1",
  sound: "metaverse-academy-sound",

  // IndexedDB database name
  postcardsDb: "metaverse-academy-postcards",
} as const;

export type StorageKeyName = keyof typeof STORAGE_KEYS;
export type StorageKeyValue = (typeof STORAGE_KEYS)[StorageKeyName];
