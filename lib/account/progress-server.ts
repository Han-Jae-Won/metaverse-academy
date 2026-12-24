import "server-only";
import type { TransactionSql } from "postgres";
import { clean } from "../clean";
import { isCourseId } from "../content";
import { getContent } from "../content-server";
import type { SaveDoc } from "./merge";
import { AccountError, db } from "./server";

/**
 * What the server works out from saved progress: weekly ranking, invite rewards, certificates.
 * The browser reports the progress, so these checks stop impossible claims, not every clever one.
 */

/** More than a long day of play earns; anything above it is not counted for the ranking. */
const MAX_XP_PER_DAY = 2000;
const MAX_FRIENDS = 20;
const TOP = 20;

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

export const earnedXp = (before: SaveDoc, after: SaveDoc) => Math.floor(num(after.retention?.xp) - num(before.retention?.xp));

export async function addDailyXp(sql: TransactionSql, accountId: string, gained: number) {
  const xp = Math.min(gained, MAX_XP_PER_DAY);
  await sql`
    insert into academy.daily_xp (account_id, day, xp)
    values (${accountId}, (now() at time zone 'Asia/Seoul')::date, ${xp})
    on conflict (account_id, day) do update set xp = least(${MAX_XP_PER_DAY}, academy.daily_xp.xp + ${xp})`;
}

export async function recordProgress(accountId: string, save: SaveDoc) {
  const lessons = (save.main?.completedLessons ?? {}) as Record<string, unknown>;
  if (Object.keys(lessons).length > 0) await countFriend(accountId);
  await registerCertificates(accountId, save, lessons);
}

/** Pays the inviter once, when the friend finishes a first lesson. */
async function countFriend(accountId: string) {
  await db()`
    with friend as (
      update academy.accounts set invite_counted = true
      where id = ${accountId} and invited_by is not null and not invite_counted
      returning invited_by
    )
    update academy.accounts a set friends = a.friends + 1
    from friend where a.id = friend.invited_by and a.friends < ${MAX_FRIENDS}`;
}

async function registerCertificates(accountId: string, save: SaveDoc, lessons: Record<string, unknown>) {
  const certs = Object.entries((save.main?.certificates ?? {}) as Record<string, Record<string, unknown> | null>);
  if (!certs.length) return;
  const known = await db()<{ serial: string }[]>`select serial from academy.certificates where account_id = ${accountId}`;
  const fresh = certs.filter(([, c]) => c && !known.some((k) => k.serial === c.serial));
  if (!fresh.length) return;
  const { courses, settings } = await getContent();
  for (const [courseId, c] of fresh) {
    const issued = new Date(String(c!.issuedAt));
    const score = num(c!.score);
    const ok =
      isCourseId(courseId) &&
      /^MA-[A-Z]{2}-[0-9A-Z]{6,12}$/.test(String(c!.serial)) &&
      score >= Math.round(settings.finalPassRatio * 100) &&
      score <= 100 &&
      issued.getTime() <= Date.now() + 86400_000 &&
      courses[courseId].lessons.every((l) => lessons[l.id]);
    if (!ok) continue;
    await db()`
      insert into academy.certificates (serial, account_id, course_id, score, issued_at)
      values (${String(c!.serial)}, ${accountId}, ${courseId}, ${score}, ${issued.toISOString()})
      on conflict (serial) do nothing`;
  }
}

/** "김민지" → "김*지": enough to compare with the certificate in hand, not enough to look someone up. */
export function maskName(name: string) {
  const c = [...name];
  if (c.length <= 1) return "*";
  if (c.length === 2) return `${c[0]}*`;
  return c[0] + "*".repeat(c.length - 2) + c[c.length - 1];
}

export async function findCertificate(serial: string) {
  const [row] = await db()<{ course_id: string; score: number; issued_at: Date; name: string | null }[]>`
    select c.course_id, c.score, c.issued_at, a.save->'main'->>'name' as name
    from academy.certificates c join academy.accounts a on a.id = c.account_id
    where c.serial = ${serial.trim().toUpperCase()}`;
  if (!row || !isCourseId(row.course_id)) throw new AccountError(404, "등록된 수료증을 찾지 못했어요. 발급번호를 다시 확인해 주세요.");
  const { courses } = await getContent();
  const course = courses[row.course_id];
  return { course: `${course.emoji} ${course.title}`, score: row.score, issuedAt: row.issued_at, name: maskName(row.name ?? "") };
}

/** This week's ranking (from Monday, Korean time). Only people who joined are listed. */
export async function readRanking(accountId: string | null) {
  const rows = await db()<{ me: boolean; name: string | null; xp: number; place: number }[]>`
    with week as (
      select account_id, sum(xp)::int as xp from academy.daily_xp
      where day >= date_trunc('week', now() at time zone 'Asia/Seoul')::date
      group by account_id
    ), board as (
      select a.id, a.save->'main'->>'name' as name, w.xp, rank() over (order by w.xp desc)::int as place
      from week w join academy.accounts a on a.id = w.account_id
      where a.ranked
    )
    select b.id is not distinct from ${accountId}::uuid as me, b.name, b.xp, b.place
    from board b where b.place <= ${TOP} or b.id = ${accountId}::uuid
    order by b.place, b.id limit ${TOP + 1}`;
  const [mine] = accountId
    ? await db()<{ ranked: boolean }[]>`select ranked from academy.accounts where id = ${accountId}`
    : [];
  return {
    joined: mine?.ranked ?? false,
    rows: rows.map((r) => ({ me: r.me, name: clean(r.name ?? "", 12) || "학생", xp: r.xp, place: r.place })),
  };
}

export async function setRanked(accountId: string, ranked: boolean) {
  await db()`update academy.accounts set ranked = ${ranked} where id = ${accountId}`;
}
