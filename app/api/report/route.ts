import { AccountError, handle, limit } from "@/lib/account/server";
import { clean } from "@/lib/clean";
import { isHallId } from "@/lib/halls";
import { isReportReason } from "@/lib/reports";
import { addReport } from "@/lib/reports-server";

export const dynamic = "force-dynamic";

/** Someone reported a chat message. Who reported it is not stored. */
export async function POST(req: Request) {
  return handle(async () => {
    const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    const text = clean(String(b?.text ?? ""), 80);
    if (!text || !isReportReason(b?.reason) || !isHallId(b.hall)) throw new AccountError(400, "신고할 내용을 알 수 없어요.");
    await limit(req, "report", 30, 10);
    await addReport({
      reason: b.reason,
      hall: b.hall,
      name: clean(String(b.name ?? ""), 12) || "학생",
      text,
      recent: (Array.isArray(b.recent) ? b.recent : []).slice(-5).map((t) => clean(String(t), 80)),
    });
    return Response.json({ ok: true });
  });
}
