import "server-only";
import { createHash, createHmac, randomBytes, randomInt, scrypt } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import postgres from "postgres";
import { CODE_ALPHABET, CODE_LENGTH, isCode, normalizeCode } from "./code";
import type { SaveDoc } from "./merge";
import { addDailyXp, earnedXp, recordProgress } from "./progress-server";

/**
 * Accounts without personal information: a learner gets a random study code and logs in with it.
 * Works with any Postgres (Neon, Supabase…) through DATABASE_URL; without it the feature is hidden.
 */
const COOKIE = "academy_session";
const SESSION_DAYS = 180;
/** Browsers refuse background (keepalive) requests over 64 KB, so saves must stay below that. */
export const MAX_SAVE_BYTES = 60_000;
/** Sections a save may contain. The gratitude journal is private and never leaves the device. */
const SECTIONS = ["main", "adventure", "retention", "invite", "review", "fishing", "leisure", "retro", "books", "pizza", "lab", "sea", "band", "story", "life", "zoo", "mind", "train"];

export type Sql = ReturnType<typeof postgres>;
let client: Sql | null = null;

export function accountsEnabled() {
  return !!process.env.DATABASE_URL;
}

export function db() {
  // prepare: false keeps transaction poolers (Neon, Supabase) happy.
  client ??= postgres(process.env.DATABASE_URL!, { max: 3, idle_timeout: 20, connect_timeout: 10, prepare: false });
  return client;
}

export class AccountError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
const scryptAsync = promisify(scrypt) as (pw: string, salt: string, len: number) => Promise<Buffer>;
/** The code is random, so one fixed salt is enough; the slow hash is what protects a leaked table. */
const hashCode = async (code: string) => (await scryptAsync(code, "metaverse-academy-code-v1", 32)).toString("hex");

function newCode() {
  return Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("");
}

/** Counts tries per visitor. A whole classroom can share one address, so limits are generous. */
export async function limit(req: Request, action: string, max: number, minutes: number) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const key = createHmac("sha256", process.env.DATABASE_URL!).update(`${action}:${ip}`).digest("hex");
  const sql = db();
  await sql`delete from academy.attempts where resets_at < now()`;
  const [row] = await sql<{ count: number }[]>`
    insert into academy.attempts (key, count, resets_at)
    values (${key}, 1, now() + ${minutes} * interval '1 minute')
    on conflict (key) do update set count = academy.attempts.count + 1
    returning count`;
  if (row.count > max) throw new AccountError(429, "너무 여러 번 시도했어요. 잠시 뒤에 다시 해 주세요.");
}

async function startSession(accountId: string) {
  const token = randomBytes(32).toString("base64url");
  const sql = db();
  await sql`delete from academy.sessions where expires_at < now()`;
  await sql`
    insert into academy.sessions (token_hash, account_id, expires_at)
    values (${sha256(token)}, ${accountId}, now() + ${SESSION_DAYS} * interval '1 day')`;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

/** The logged-in account id, or null. */
export async function currentAccount(): Promise<string | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (token) {
    const [row] = await db()<{ account_id: string }[]>`
      select account_id from academy.sessions where token_hash = ${sha256(token)} and expires_at > now()`;
    if (row) return row.account_id;
  }
  return null;
}

export async function requireAccount(): Promise<string> {
  const id = await currentAccount();
  if (!id) throw new AccountError(401, "다시 로그인해 주세요.");
  return id;
}

/** `invite` is the code from the link a friend shared, if there was one. */
export async function createAccount(invite: unknown) {
  const code = newCode();
  const [row] = await db()<{ id: string }[]>`
    insert into academy.accounts (code_hash, invited_by)
    values (${await hashCode(code)}, (select id from academy.accounts where invite_code = ${String(invite ?? "")}))
    returning id`;
  await startSession(row.id);
  return { id: row.id, code };
}

export async function login(input: unknown) {
  const code = normalizeCode(String(input ?? ""));
  const [row] = isCode(code)
    ? await db()<{ id: string }[]>`select id from academy.accounts where code_hash = ${await hashCode(code)}`
    : [];
  if (!row) throw new AccountError(404, "맞는 학습 코드가 없어요. 다시 확인해 주세요.");
  await startSession(row.id);
  return { id: row.id };
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db()`delete from academy.sessions where token_hash = ${sha256(token)}`;
  jar.delete(COOKIE);
}

/** A new code replaces the old one and logs out every other device. */
export async function replaceCode(accountId: string) {
  const code = newCode();
  const hash = await hashCode(code);
  await db().begin(async (sql) => {
    await sql`update academy.accounts set code_hash = ${hash} where id = ${accountId}`;
    await sql`delete from academy.sessions where account_id = ${accountId}`;
  });
  await startSession(accountId);
  return { code };
}

export async function deleteAccount(accountId: string) {
  await db()`delete from academy.accounts where id = ${accountId}`;
  (await cookies()).delete(COOKIE);
}

type SaveRow = { rev: number; save: SaveDoc; last_push: string | null; invite_code: string; friends: number };
const toSave = (id: string, r: SaveRow) => ({
  id,
  rev: r.rev,
  save: r.save,
  pushId: r.last_push,
  inviteCode: r.invite_code,
  friends: r.friends,
});

export async function readSave(accountId: string) {
  const [row] = await db()<SaveRow[]>`select rev, save, last_push, invite_code, friends from academy.accounts where id = ${accountId}`;
  if (!row) throw new AccountError(401, "다시 로그인해 주세요.");
  return toSave(accountId, row);
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Stores the save only if nobody saved in between; otherwise returns the newer one to merge with. */
export async function writeSave(accountId: string, body: unknown) {
  const { rev, pushId, save } = isObj(body) ? body : {};
  if (!Number.isInteger(rev) || typeof pushId !== "string" || pushId.length > 64 || !isObj(save) || !isObj(save.main)) {
    throw new AccountError(400, "저장할 기록의 형식이 맞지 않아요.");
  }
  const clean: Record<string, unknown> = {};
  for (const s of SECTIONS) if (isObj(save[s])) clean[s] = save[s];
  clean.main = Object.fromEntries(Object.entries(save.main).filter(([k]) => k !== "journal"));
  if (Buffer.byteLength(JSON.stringify(clean)) > MAX_SAVE_BYTES) throw new AccountError(413, "기록이 너무 커서 저장하지 못했어요.");

  const row = await db().begin(async (sql) => {
    const [before] = await sql<{ save: SaveDoc }[]>`
      select save from academy.accounts where id = ${accountId} and rev = ${rev as number} for update`;
    if (!before) return null;
    const [saved] = await sql<{ rev: number }[]>`
      update academy.accounts
      set save = ${sql.json(clean as never)}, rev = rev + 1, last_push = ${pushId}, updated_at = now()
      where id = ${accountId}
      returning rev`;
    // The first save brings progress from before the account existed, so it doesn't count as earned today.
    const gained = rev === 0 ? 0 : earnedXp(before.save, clean as SaveDoc);
    if (gained > 0) await addDailyXp(sql, accountId, gained);
    return saved;
  });
  // Rankings and certificates are extras: a problem there must not make saving fail.
  if (row) await recordProgress(accountId, clean as SaveDoc).catch((e) => console.error("progress record failed", e));
  return row ? { ok: true as const, rev: row.rev } : { ok: false as const, current: await readSave(accountId) };
}

/** Shared wrapper: hides the feature without a database and turns errors into friendly messages. */
export async function handle(fn: () => Promise<Response>): Promise<Response> {
  if (!accountsEnabled()) return Response.json({ error: "아직 준비 중이에요." }, { status: 503 });
  try {
    const res = await fn();
    res.headers.set("Cache-Control", "no-store");
    return res;
  } catch (e) {
    if (e instanceof AccountError) return Response.json({ error: e.message }, { status: e.status });
    console.error("account request failed", e);
    return Response.json({ error: "서버에 연결하지 못했어요. 잠시 뒤에 다시 해 주세요." }, { status: 500 });
  }
}
