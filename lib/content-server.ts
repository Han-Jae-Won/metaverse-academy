import "server-only";
import { timingSafeEqual } from "node:crypto";
import { del, list, put } from "@vercel/blob";
import { unstable_cache, revalidateTag } from "next/cache";
import { DEFAULT_CONTENT, normalizeContent, type Content } from "./content";

const PREFIX = "content/courses-";
const KEEP_VERSIONS = 10;
const TAG = "academy-content";

export function blobConfigured() {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
}

async function listVersions() {
  const { blobs } = await list({ prefix: PREFIX, limit: 100 });
  return blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt));
}

async function readLatest(): Promise<Content> {
  if (!blobConfigured()) return DEFAULT_CONTENT;
  const [latest] = await listVersions();
  if (!latest) return DEFAULT_CONTENT;
  // Each version is a new immutable file, so CDN caching of the file itself is safe.
  const res = await fetch(latest.url, { cache: "no-store" });
  if (!res.ok) return DEFAULT_CONTENT;
  return normalizeContent(await res.json());
}

/** Cached across requests; invalidated whenever an admin saves. */
export const getContent = unstable_cache(readLatest, [TAG], { tags: [TAG], revalidate: 3600 });

export async function saveContent(content: Content) {
  const body = JSON.stringify({ ...content, updatedAt: new Date().toISOString() });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  await put(`${PREFIX}${stamp}.json`, body, {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: true,
  });
  // Keep a short history, drop the rest.
  const versions = await listVersions();
  const old = versions.slice(KEEP_VERSIONS).map((b) => b.url);
  if (old.length) await del(old);
  revalidateTag(TAG, { expire: 0 });
}

export async function resetContent() {
  const versions = await listVersions();
  if (versions.length) await del(versions.map((b) => b.url));
  revalidateTag(TAG, { expire: 0 });
}

export function checkAdmin(req: Request) {
  const expected = process.env.ADMIN_PASSWORD;
  const given = req.headers.get("x-admin-password") ?? "";
  if (!expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
