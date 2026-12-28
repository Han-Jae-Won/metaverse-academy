"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useStore } from "../store";
import { useAdventure } from "../adventure";
import { useRetention } from "../retention";
import { FRIEND_REWARD, useShare } from "../share";
import { useReview } from "../review";
import { useFestival } from "../festivalNotes";
import { useFishing } from "../fishing";
import { useRetro } from "../retro";
import { useBooks } from "../books";
import { usePizza } from "../pizza";
import { useLab } from "../lab";
import { useLeisure } from "../leisure";
import { useSea } from "../seaPlay";
import { useBand } from "../band";
import { useStory } from "../story";
import { useLifeQuiz } from "../lifeQuiz";
import { useMindWalk } from "../mindWalk";
import { useTrainNotes } from "../trainNotes";
import { useZooNotes } from "../zooNotes";
import { useDino } from "../dinoPlay";
import { useCook } from "../cook";
import { useLibrary } from "../library";
import { useEcon } from "../econ";
import { useExtras } from "../extras/notes";
import { useTrivia } from "../trivia";
import { useNewsroom } from "../newsroom";
import { useTour } from "../tour";
import { useHistory } from "../history";
import { useAiNotes } from "../aiNotes";
import { useMath } from "../mathNotes";
import { useCodeNotes, usePlazaDrawing } from "../codeNotes";
import { clearCards } from "../postcardAlbum";
import { mergeSaves, same, type Obj, type SaveDoc } from "./merge";
import { restoring } from "./restoring";
import { saveUsage, type Section } from "./sections";

/**
 * Keeps this device and the account in step.
 * The game keeps writing to localStorage as before, so it still works offline and without an account.
 */
type Remote = { id: string; rev: number; save: SaveDoc; pushId: string | null; inviteCode: string; friends: number };

type AccountState = {
  accountId: string | null;
  rev: number;
  /** What this device and the server last agreed on. */
  base: SaveDoc | null;
  /** A save that was sent but whose answer we haven't seen (e.g. the tab was closed). */
  pending: { pushId: string; save: SaveDoc } | null;
  savedAt: number | null;
  /** The session ended: progress stays on this device until the learner logs in again. */
  expired: boolean;
  /** Not stored: is the feature switched on, and did the last sync fail? */
  enabled: boolean;
  failed: boolean;
};

const loggedOut = { accountId: null, rev: 0, base: null, pending: null, savedAt: null, expired: false, failed: false };

export const useAccount = create<AccountState>()(
  persist(() => ({ ...loggedOut, enabled: false }) as AccountState, {
    name: "metaverse-academy-account-v1",
    partialize: ({ accountId, rev, base, pending, savedAt, expired }) => ({ accountId, rev, base, pending, savedAt, expired }),
  }),
);

/* ---------------- reading and writing the game's stores ---------------- */

/** One store for each section in sections.ts. */
const STORES = {
  main: useStore,
  adventure: useAdventure,
  retention: useRetention,
  invite: useShare,
  review: useReview,
  fishing: useFishing,
  leisure: useLeisure,
  retro: useRetro,
  books: useBooks,
  pizza: usePizza,
  lab: useLab,
  sea: useSea,
  band: useBand,
  story: useStory,
  life: useLifeQuiz,
  zoo: useZooNotes,
  mind: useMindWalk,
  train: useTrainNotes,
  festival: useFestival,
  dino: useDino,
  cook: useCook,
  trivia: useTrivia,
  extras: useExtras,
  newsroom: useNewsroom,
  tour: useTour,
  history: useHistory,
  ai: useAiNotes,
  library: useLibrary,
  math: useMath,
  code: useCodeNotes,
  econ: useEcon,
} satisfies Record<Section, unknown>;
type AnyStore = {
  getState: () => object;
  getInitialState: () => object;
  setState: (s: object) => void;
  subscribe: (fn: () => void) => void;
  persist: { getOptions: () => { partialize?: (s: never) => unknown } };
};
const entries = Object.entries(STORES) as unknown as [Section, AnyStore][];

/** On this device only: the journal and the moods are private, and the last hall is just a shortcut. */
const LOCAL_ONLY = new Set(["main.journal", "main.moods", "main.lastHall"]);

/** The part of a store's state that it keeps in localStorage. */
function persisted(store: AnyStore, state: object): object {
  const pick = store.persist.getOptions().partialize as ((s: object) => object) | undefined;
  return pick ? pick(state) : state;
}

function readLocal(): SaveDoc {
  const doc: SaveDoc = {};
  for (const [name, store] of entries) {
    const state = persisted(store, store.getState());
    const kept = Object.entries(state).filter(([k]) => !LOCAL_ONLY.has(`${name}.${k}`));
    // through JSON: exactly what the server will store
    doc[name] = JSON.parse(JSON.stringify(Object.fromEntries(kept))) as Obj;
  }
  return doc;
}

/** How much of the save's size limit this device's progress takes. */
export const localUsage = () => saveUsage(readLocal());

function writeLocal(doc: SaveDoc) {
  restoring(() => {
    for (const [name, store] of entries) if (doc[name]) store.setState(doc[name]);
  });
}

/** Has anything worth keeping happened on this device? */
export function hasLocalProgress() {
  const s = useStore.getState();
  return s.coins > 0 || s.owned.length > 0 || s.stamps.length > 0 || s.animals.length > 0 || Object.keys(s.completedLessons).length > 0;
}

/* ---------------- talking to the server ---------------- */

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly body?: unknown,
  ) {
    super(message);
  }
}

export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/account${path}`, {
      method,
      // lets the last save finish even when the tab is closing
      keepalive: method === "PUT",
      ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new ApiError(0, "인터넷 연결을 확인해 주세요.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error ?? "문제가 생겼어요. 잠시 뒤에 다시 해 주세요.", data);
  return data as T;
}

/** Take in what the server has, keeping whatever changed on this device since the last sync. */
function absorb(remote: Remote) {
  const { pending, rev } = useAccount.getState();
  // Our last save did arrive, we just never saw the answer.
  if (pending && remote.pushId === pending.pushId) {
    useAccount.setState({ base: pending.save, rev: remote.rev, pending: null });
    return;
  }
  if (remote.rev !== rev) {
    writeLocal(mergeSaves(useAccount.getState().base, readLocal(), remote.save));
    useAccount.setState({ base: remote.save, rev: remote.rev });
  }
  useAccount.setState({ pending: null });
}

async function pull() {
  const remote = await api<Remote>("/save");
  absorb(remote);
  // Only after absorbing: the save knows which friends another device was already paid for.
  const { myCode, friendsPaid } = useShare.getState();
  if (myCode !== remote.inviteCode) useShare.setState({ myCode: remote.inviteCode });
  const fresh = remote.friends - friendsPaid;
  if (fresh > 0) {
    useShare.setState({ friendsPaid: remote.friends });
    useStore.getState().addCoins(fresh * FRIEND_REWARD, `초대한 친구 ${fresh}명이 첫 강의를 끝냈어요! 🎁`);
  }
}

async function push() {
  for (let tries = 0; tries < 4; tries++) {
    if (useAccount.getState().pending) await pull();
    const { base, rev } = useAccount.getState();
    const save = readLocal();
    if (base && same(save, base)) return;
    const pushId = crypto.randomUUID();
    useAccount.setState({ pending: { pushId, save } });
    try {
      const done = await api<{ rev: number }>("/save", "PUT", { rev, pushId, save });
      useAccount.setState({ base: save, rev: done.rev, pending: null });
      return;
    } catch (e) {
      // Another device saved first: merge its changes, then try again.
      if (!(e instanceof ApiError) || e.status !== 409) throw e;
      absorb(e.body as Remote);
    }
  }
  throw new ApiError(409, "다른 기기에서 저장하는 중이에요. 잠시 뒤에 다시 해 주세요.");
}

/** One sync at a time; everyone who asks meanwhile gets a run that starts after the current one. */
let queue: Promise<void> = Promise.resolve();
function exclusive(job: () => Promise<void>) {
  const run = queue.then(job);
  queue = run.catch(() => {});
  return run;
}

const active = () => {
  const s = useAccount.getState();
  return s.enabled && !!s.accountId && !s.expired;
};

function sync(first = false) {
  return exclusive(async () => {
    if (!active()) return;
    try {
      if (first) await pull();
      await push();
      useAccount.setState({ savedAt: Date.now(), failed: false });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) useAccount.setState({ expired: true });
      else useAccount.setState({ failed: true });
      throw e;
    }
  });
}

/* ---------------- when to save ---------------- */

const SAVE_AFTER_MS = 4000;
const RETRY_MS = 60_000;
let started = false;
let timer: ReturnType<typeof setTimeout> | undefined;

function saveSoon() {
  if (timer || !active()) return;
  timer = setTimeout(() => {
    timer = undefined;
    sync().catch(() => {});
  }, SAVE_AFTER_MS);
}

function flush() {
  if (!timer) return;
  clearTimeout(timer);
  timer = undefined;
  sync().catch(() => {});
}

/** Safe to call from every page; only the first call does anything. */
export function startAccountSync() {
  if (started) return;
  started = true;
  for (const [, store] of entries) store.subscribe(saveSoon);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
    else sync(true).catch(() => {});
  });
  setInterval(() => {
    if (useAccount.getState().failed) sync().catch(() => {});
  }, RETRY_MS);
  api<{ enabled: boolean }>("")
    .then(({ enabled }) => {
      useAccount.setState({ enabled });
      return sync(true);
    })
    .catch(() => {});
}

/* ---------------- what the account window does ---------------- */

/** Start an account from the progress on this device. Returns the study code, shown once. */
export async function createAccount() {
  const { id, code } = await api<{ id: string; code: string }>("", "POST", { invite: useShare.getState().inviterCode });
  useAccount.setState({ ...loggedOut, accountId: id });
  await sync(true).catch(() => {});
  return code;
}

/** `keepLocal`: add this device's progress to the account instead of replacing it. */
export async function login(code: string, keepLocal: boolean) {
  const { id } = await api<{ id: string }>("/login", "POST", { code });
  const previous = useAccount.getState().accountId;
  const back = previous === id;
  await exclusive(async () => {
    if (back) {
      useAccount.setState({ expired: false });
      return;
    }
    const remote = await api<Remote>("/save");
    // What is on this device belongs to someone else's account: never mix it in.
    if (!keepLocal || previous) {
      resetStores();
      await clearCards().catch(() => {});
    }
    writeLocal(remote.save.main ? mergeSaves(null, readLocal(), remote.save) : readLocal());
    useAccount.setState({ ...loggedOut, accountId: id, rev: remote.rev, base: remote.save.main ? remote.save : null });
  });
  await sync(true).catch(() => {});
}

function resetStores() {
  restoring(() => {
    for (const [, store] of entries) store.setState(persisted(store, store.getInitialState()));
  });
  usePlazaDrawing.getState().hang(null);
}

/** Saves, then clears this device so the next person on a shared computer starts fresh. */
export async function logout() {
  if (active()) await sync();
  await api("/login", "DELETE");
  clearDevice();
}

/** For an ended session or a dead connection: clears the device even though the last changes may be lost. */
export function clearDevice() {
  clearTimeout(timer);
  timer = undefined;
  useAccount.setState(loggedOut);
  resetStores();
  const leave = () => (window.location.href = "/");
  // the postcard pictures too, but never get stuck here because of them
  Promise.race([clearCards(), new Promise((r) => setTimeout(r, 1500))]).then(leave, leave);
}

export async function replaceCode() {
  return (await api<{ code: string }>("/code", "POST")).code;
}

/** Deletes everything on the server. The progress on this device stays. */
export async function deleteAccount() {
  await exclusive(async () => {
    await api("", "DELETE");
    useAccount.setState(loggedOut);
    useShare.setState({ myCode: null, friendsPaid: 0 });
  });
}
