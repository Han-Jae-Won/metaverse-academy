import "server-only";
import { db } from "./account/server";
import type { ChatReport, ReportReason } from "./reports";

/** Reports hold what children wrote, so they are not kept longer than needed. */
const KEEP_DAYS = 90;

export async function addReport(r: Omit<ChatReport, "id" | "createdAt">) {
  await db()`delete from academy.reports where created_at < now() - ${KEEP_DAYS} * interval '1 day'`;
  await db()`
    insert into academy.reports (reason, hall, name, text, recent)
    values (${r.reason}, ${r.hall}, ${r.name}, ${r.text}, ${r.recent})`;
}

export async function readReports(): Promise<ChatReport[]> {
  const rows = await db()<{ id: string; reason: ReportReason; hall: string; name: string; text: string; recent: string[]; created_at: Date }[]>`
    select id, reason, hall, name, text, recent, created_at from academy.reports
    where created_at > now() - ${KEEP_DAYS} * interval '1 day'
    order by created_at desc limit 200`;
  return rows.map(({ created_at, ...r }) => ({ ...r, createdAt: created_at.toISOString() }));
}

export async function deleteReport(id: string) {
  await db()`delete from academy.reports where id::text = ${id}`;
}
