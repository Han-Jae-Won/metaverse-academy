import { AccountError, handle } from "@/lib/account/server";
import { checkAdmin } from "@/lib/content-server";
import { deleteReport, readReports } from "@/lib/reports-server";

export const dynamic = "force-dynamic";

function requireAdmin(req: Request) {
  if (!checkAdmin(req)) throw new AccountError(401, "관리자 비밀번호가 맞지 않아요.");
}

export async function GET(req: Request) {
  return handle(async () => {
    requireAdmin(req);
    return Response.json({ reports: await readReports() });
  });
}

/** The admin dealt with a report. */
export async function DELETE(req: Request) {
  return handle(async () => {
    requireAdmin(req);
    await deleteReport(new URL(req.url).searchParams.get("id") ?? "");
    return Response.json({ ok: true });
  });
}
