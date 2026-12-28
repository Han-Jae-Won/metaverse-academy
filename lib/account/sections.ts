import { STORAGE_KEYS } from "../storageKeys";

/**
 * What a learner's account keeps. The browser (client.ts) and the server (server.ts) both read this list.
 *
 * To save another store with the account, add a line here. `npm run typecheck` then asks for the store
 * itself in client.ts, and `npm test` fails when a stored key is missing from both lists below.
 * Never rename a section or a key: people's saved progress is filed under them.
 */
export const SECTIONS = {
  main: { key: STORAGE_KEYS.main, label: "진도·코인·내 방" },
  adventure: { key: STORAGE_KEYS.adventure, label: "명소·보물찾기" },
  retention: { key: STORAGE_KEYS.retention, label: "출석·임무·업적" },
  invite: { key: STORAGE_KEYS.invite, label: "친구 초대" },
  review: { key: STORAGE_KEYS.review, label: "복습 몬스터" },
  fishing: { key: STORAGE_KEYS.fishing, label: "낚시" },
  leisure: { key: STORAGE_KEYS.leisure, label: "놀이섬" },
  retro: { key: STORAGE_KEYS.retro, label: "추억의 놀이" },
  books: { key: STORAGE_KEYS.books, label: "그림책" },
  pizza: { key: STORAGE_KEYS.pizza, label: "피자 가게" },
  lab: { key: STORAGE_KEYS.lab, label: "과학 실험실" },
  sea: { key: STORAGE_KEYS.sea, label: "바다 활동" },
  band: { key: STORAGE_KEYS.band, label: "합주" },
  story: { key: STORAGE_KEYS.story, label: "마을 이야기" },
  life: { key: STORAGE_KEYS.life, label: "생활 퀴즈" },
  zoo: { key: STORAGE_KEYS.zooNotes, label: "동물 관찰·먹이 주기" },
  mind: { key: STORAGE_KEYS.mind, label: "마음 산책" },
  train: { key: STORAGE_KEYS.train, label: "기차 명령" },
  festival: { key: STORAGE_KEYS.festival, label: "계절 축제" },
  dino: { key: STORAGE_KEYS.dino, label: "공룡섬·화석 발굴" },
  cook: { key: STORAGE_KEYS.cook, label: "요리관" },
  newsroom: { key: STORAGE_KEYS.newsroom, label: "뉴스 탐정·스크랩" },
  tour: { key: STORAGE_KEYS.tour, label: "관광 정보관" },
  history: { key: STORAGE_KEYS.history, label: "역사관" },
  ai: { key: STORAGE_KEYS.ai, label: "AI관" },
  library: { key: STORAGE_KEYS.library, label: "도서관·독서 기록" },
  math: { key: STORAGE_KEYS.math, label: "수학관" },
  code: { key: STORAGE_KEYS.code, label: "코딩관 그림·알고리즘" },
  econ: { key: STORAGE_KEYS.econ, label: "경제관·저금 목표" },
  trivia: { key: STORAGE_KEYS.trivia, label: "상식관" },
  extras: { key: STORAGE_KEYS.extras, label: "체험 마당" },
} as const;

export type Section = keyof typeof SECTIONS;
export const SECTION_IDS = Object.keys(SECTIONS) as Section[];

/** Stored in the browser but not sent to the account, on purpose: the login itself, a choice of rides for this device, and the picture hung in the plaza (its code is in the account). */
export const DEVICE_ONLY_KEYS = [STORAGE_KEYS.account, STORAGE_KEYS.rides, STORAGE_KEYS.plazaDrawing];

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
