import { list } from "@vercel/blob";
import { db } from "@/lib/account/server";
import { checkAdmin } from "@/lib/content-server";
import { setupRows, type FeatureId } from "@/lib/setup";

export const dynamic = "force-dynamic";

const WAIT_MS = 6000;

/** Asks a service for something small, to catch values that are set but wrong. */
const PROBES: Partial<Record<FeatureId, () => Promise<unknown>>> = {
  accounts: () => db()`select 1 from academy.accounts limit 1`.then((rows) => rows.length),
  adminCourses: () => list({ limit: 1 }),
  // both tables: the code was deployed without its tables if one is missing
  guestbook: () => db()`select (select count(*) from academy.guestbook) + (select count(*) from academy.reports) as n`.then((rows) => rows.length),
};

const inTime = (job: Promise<unknown>) => Promise.race([job, new Promise((_, no) => setTimeout(() => no(new Error("timeout")), WAIT_MS))]);

/** What is switched on in this deployment and why the rest is off. For the admin only. */
export async function GET(req: Request) {
  if (!checkAdmin(req)) return Response.json({ error: "unauthorized" }, { status: 401 });
  const rows = await Promise.all(
    setupRows().map(async (row) => {
      const probe = PROBES[row.id];
      if (!row.on || !probe) return row;
      try {
        await inTime(probe());
        return row;
      } catch (e) {
        console.error(`setup check failed: ${row.id}`, e);
        return { ...row, broken: "값은 있지만 연결되지 않아요. 값이 맞는지 확인해 주세요. 자세한 이유는 서버 로그에 있어요." };
      }
    }),
  );
  return Response.json({ rows }, { headers: { "Cache-Control": "no-store" } });
}
