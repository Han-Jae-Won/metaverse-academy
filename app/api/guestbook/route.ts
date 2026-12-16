import { NextResponse } from "next/server";
import { del, list, put } from "@vercel/blob";
import { isHallId, type HallId } from "@/lib/halls";

export const dynamic = "force-dynamic";

export type GuestbookEntry = {
  id: string;
  name: string;
  hall: HallId;
  text: string;
  likes: number;
  createdAt: string;
};

const PREFIX = "guestbook/entries-";
const MAX_ENTRIES = 60;
const BAD_WORDS = ["시발", "씨발", "병신", "fuck", "shit", "개새", "좆"];

function clean(s: string, maxLen: number) {
  let out = s.trim().slice(0, maxLen);
  for (const w of BAD_WORDS) out = out.replace(new RegExp(w, "gi"), "♡".repeat(w.length));
  return out;
}

const SEED_ENTRIES: GuestbookEntry[] = [
  {
    id: "seed-1",
    name: "지우",
    hall: "conversation",
    text: "오늘 영어 회화 3강 끝내고 수료증 도전합니다! 화이팅 ✨",
    likes: 5,
    createdAt: new Date(Date.now() - 3600_000 * 3).toISOString(),
  },
  {
    id: "seed-2",
    name: "도윤",
    hall: "coding",
    text: "독서실에서 파이썬 25분 뽀모도로 완료했어요 🐍📖",
    likes: 4,
    createdAt: new Date(Date.now() - 3600_000 * 2).toISOString(),
  },
  {
    id: "seed-3",
    name: "하늘",
    hall: "meditation",
    text: "밤하늘 보면서 모닥불 불멍하니까 마음이 정말 편해요 🔥",
    likes: 6,
    createdAt: new Date(Date.now() - 3600_000).toISOString(),
  },
];

let memEntries: GuestbookEntry[] | null = null;

function blobReady() {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
}

async function readEntries(): Promise<GuestbookEntry[]> {
  if (!blobReady()) {
    if (!memEntries) memEntries = [...SEED_ENTRIES];
    return memEntries;
  }
  try {
    const { blobs } = await list({ prefix: PREFIX, limit: 10 });
    const sorted = blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt));
    if (!sorted.length) return [...SEED_ENTRIES];
    const res = await fetch(sorted[0].url, { cache: "no-store" });
    if (!res.ok) return [...SEED_ENTRIES];
    const parsed = (await res.json()) as GuestbookEntry[];
    return Array.isArray(parsed) && parsed.length ? parsed : [...SEED_ENTRIES];
  } catch {
    return memEntries ?? [...SEED_ENTRIES];
  }
}

async function saveEntries(entries: GuestbookEntry[]) {
  const trimmed = entries.slice(0, MAX_ENTRIES);
  memEntries = trimmed;
  if (!blobReady()) return;
  try {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    await put(`${PREFIX}${stamp}.json`, JSON.stringify(trimmed), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: true,
    });
    const { blobs } = await list({ prefix: PREFIX, limit: 20 });
    const sorted = blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt));
    const old = sorted.slice(5).map((b) => b.url);
    if (old.length) await del(old);
  } catch (e) {
    console.error("guestbook save failed", e);
  }
}

export async function GET() {
  const entries = await readEntries();
  return NextResponse.json({ entries }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { name?: string; hall?: string; text?: string };
    const text = clean(String(body.text ?? ""), 80);
    const name = clean(String(body.name ?? "학생"), 12) || "학생";
    const hall: HallId = isHallId(body.hall) ? body.hall : "conversation";
    if (!text) return NextResponse.json({ error: "내용을 입력해 주세요." }, { status: 400 });

    const entries = await readEntries();
    const entry: GuestbookEntry = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      hall,
      text,
      likes: 0,
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...entries].slice(0, MAX_ENTRIES);
    await saveEntries(next);
    return NextResponse.json({ entry, entries: next });
  } catch {
    return NextResponse.json({ error: "방명록을 저장하지 못했어요." }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as { id?: string };
    const id = String(body.id ?? "");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    const entries = await readEntries();
    const next = entries.map((e) => (e.id === id ? { ...e, likes: (e.likes ?? 0) + 1 } : e));
    await saveEntries(next);
    return NextResponse.json({ entries: next });
  } catch {
    return NextResponse.json({ error: "좋아요 처리에 실패했어요." }, { status: 400 });
  }
}
