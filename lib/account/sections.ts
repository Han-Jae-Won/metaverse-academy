/**
 * What a learner's account keeps. The browser (client.ts) and the server (server.ts) both read this list.
 *
 * To save another store with the account, add a line here. `npm run typecheck` then asks for the store
 * itself in client.ts, and `npm test` fails when a stored key is missing from both lists below.
 * Never rename a section or a key: people's saved progress is filed under them.
 */
export const SECTIONS = {
  main: { key: "metaverse-academy-v1", label: "진도·코인·내 방" },
  adventure: { key: "metaverse-academy-adventure-v1", label: "명소·보물찾기" },
  retention: { key: "metaverse-academy-retention-v1", label: "출석·임무·업적" },
  invite: { key: "metaverse-academy-invite-v1", label: "친구 초대" },
  review: { key: "metaverse-academy-review-v1", label: "복습 몬스터" },
  fishing: { key: "metaverse-academy-fishing-v1", label: "낚시" },
  leisure: { key: "metaverse-academy-leisure-v1", label: "놀이섬" },
  retro: { key: "metaverse-academy-retro-v1", label: "추억의 놀이" },
  books: { key: "metaverse-academy-books-v1", label: "그림책" },
  pizza: { key: "metaverse-academy-pizza-v1", label: "피자 가게" },
  lab: { key: "metaverse-academy-lab-v1", label: "과학 실험실" },
  sea: { key: "metaverse-academy-sea-v1", label: "배·서핑" },
  band: { key: "metaverse-academy-band-v1", label: "합주" },
  story: { key: "metaverse-academy-story-v1", label: "마을 이야기" },
  life: { key: "metaverse-academy-life-v1", label: "생활 퀴즈" },
  zoo: { key: "metaverse-academy-zoo-notes-v1", label: "동물 관찰 카드" },
  mind: { key: "metaverse-academy-mind-v1", label: "마음 산책" },
  train: { key: "metaverse-academy-train-v1", label: "기차 명령" },
} as const;

export type Section = keyof typeof SECTIONS;
export const SECTION_IDS = Object.keys(SECTIONS) as Section[];

/** Stored in the browser but not sent to the account, on purpose: the login itself, and a choice of rides for this device. */
export const DEVICE_ONLY_KEYS = ["metaverse-academy-account-v1", "metaverse-academy-rides-v1"];

/** Browsers refuse background (keepalive) requests over 64 KB, so saves must stay below that. */
export const MAX_SAVE_BYTES = 60_000;

/** Bytes a value takes in the save, counted the way the server counts them. */
export const jsonBytes = (value: unknown) => new TextEncoder().encode(JSON.stringify(value)).length;

/** How full the save is, and which sections take the most room. */
export function saveUsage(save: { [section: string]: unknown }) {
  const bytes = jsonBytes(save);
  const parts = SECTION_IDS.filter((id) => save[id])
    .map((id) => ({ id, label: SECTIONS[id].label, bytes: jsonBytes(save[id]) }))
    .sort((a, b) => b.bytes - a.bytes);
  return { bytes, ratio: bytes / MAX_SAVE_BYTES, parts };
}
