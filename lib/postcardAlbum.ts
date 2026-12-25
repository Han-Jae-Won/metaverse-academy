"use client";

import { ALBUM_MAX } from "./postcard";

/** The postcard album, in this browser's IndexedDB because pictures are far too big for localStorage. */
export type SavedCard = { id: number; landmarkId: string; at: string; image: Blob };

const STORE = "cards";

function open(): Promise<IDBDatabase> {
  return new Promise((ok, no) => {
    const req = indexedDB.open("metaverse-academy-postcards", 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
    req.onsuccess = () => ok(req.result);
    req.onerror = () => no(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, job: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((ok, no) => {
      const tx = db.transaction(STORE, mode);
      const req = job(tx.objectStore(STORE));
      // a write only counts once the whole transaction is on disk
      tx.oncomplete = () => ok(req.result);
      tx.onabort = tx.onerror = () => no(tx.error ?? req.error);
    });
  } finally {
    db.close();
  }
}

/** Newest first. */
export const listCards = async () => ((await run("readonly", (s) => s.getAll())) as SavedCard[]).reverse();
export const deleteCard = (id: number) => run("readwrite", (s) => s.delete(id));
export const clearCards = () => run("readwrite", (s) => s.clear());

/** "full" when the album has no room left. */
export async function addCard(card: Omit<SavedCard, "id">): Promise<"saved" | "full"> {
  if ((await run("readonly", (s) => s.count())) >= ALBUM_MAX) return "full";
  await run("readwrite", (s) => s.add(card));
  return "saved";
}
