import "server-only";
import { randomUUID } from "node:crypto";
import { list } from "@vercel/blob";
import { AccountError, accountsEnabled, db } from "./account/server";
import { clean } from "./clean";
import { blobConfigured } from "./content-server";
import type { GuestbookEntry } from "./guestbook";
import type { HallId } from "./halls";

/**
 * The guestbook lives in Postgres, one row per entry, so people writing or liking at the same
 * moment never overwrite each other. Without a database it is kept in memory (local development).
 */
const SHOWN = 60;
const KEPT = 500;
/** Where entries were kept before: one JSON file holding the whole list. */
const OLD_PREFIX = "guestbook/entries-";

const ago = (hours: number) => new Date(Date.now() - hours * 3600_000).toISOString();
const seeds = (): GuestbookEntry[] => [
  { id: "seed-3", name: "하늘", hall: "meditation", text: "밤하늘 보면서 모닥불 불멍하니까 마음이 정말 편해요 🔥", likes: 6, createdAt: ago(1) },
  { id: "seed-2", name: "도윤", hall: "coding", text: "독서실에서 파이썬 25분 뽀모도로 완료했어요 🐍📖", likes: 4, createdAt: ago(2) },
  { id: "seed-1", name: "지우", hall: "conversation", text: "오늘 영어 회화 3강 끝내고 수료증 도전합니다! 화이팅 ✨", likes: 5, createdAt: ago(3) },
];

let memory: GuestbookEntry[] | null = null;
const inMemory = () => (memory ??= seeds());

type Row = { id: string; name: string; hall: HallId; text: string; likes: number; created_at: Date };

async function newest(): Promise<GuestbookEntry[]> {
  const rows = await db()<Row[]>`
    select id, name, hall, text, likes, created_at from academy.guestbook order by created_at desc, id limit ${SHOWN}`;
  // Cleaned again on the way out, so words added to the list later also hide in older entries.
  return rows.map((r) => ({ id: r.id, name: clean(r.name, 12), hall: r.hall, text: clean(r.text, 80), likes: r.likes, createdAt: r.created_at.toISOString() }));
}

/** Fills the empty table once from the old file. A failed read throws, so nothing is replaced by the examples. */
async function moveOldEntries() {
  let old = seeds();
  if (blobConfigured()) {
    const { blobs } = await list({ prefix: OLD_PREFIX, limit: 100 });
    const [latest] = blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt));
    if (latest) {
      const res = await fetch(latest.url, { cache: "no-store" });
      if (!res.ok) throw new Error(`old guestbook read failed: ${res.status}`);
      old = (await res.json()) as GuestbookEntry[];
    }
  }
  for (const e of old) {
    await db()`
      insert into academy.guestbook (id, name, hall, text, likes, created_at)
      values (${e.id}, ${e.name}, ${e.hall}, ${e.text}, ${e.likes ?? 0}, ${e.createdAt})
      on conflict (id) do nothing`;
  }
}

export async function readGuestbook(): Promise<GuestbookEntry[]> {
  if (!accountsEnabled()) return inMemory();
  const entries = await newest();
  if (entries.length) return entries;
  await moveOldEntries();
  return newest();
}

export async function addEntry(name: string, hall: HallId, text: string) {
  const id = randomUUID();
  if (!accountsEnabled()) {
    memory = [{ id, name, hall, text, likes: 0, createdAt: new Date().toISOString() }, ...inMemory()].slice(0, SHOWN);
    return;
  }
  await readGuestbook(); // the old entries go in first
  const added = await db()`
    insert into academy.guestbook (id, name, hall, text)
    select ${id}, ${name}, ${hall}, ${text}
    where not exists (
      select 1 from academy.guestbook where name = ${name} and text = ${text} and created_at > now() - interval '1 day'
    )
    returning id`;
  if (!added.length) throw new AccountError(409, "방금 남긴 글과 똑같아요. 다른 말로 남겨 주세요.");
  await db()`delete from academy.guestbook where id in (select id from academy.guestbook order by created_at desc, id offset ${KEPT})`;
}

export async function likeEntry(id: string) {
  if (!accountsEnabled()) {
    memory = inMemory().map((e) => (e.id === id ? { ...e, likes: e.likes + 1 } : e));
    return;
  }
  await db()`update academy.guestbook set likes = likes + 1 where id = ${id}`;
}
