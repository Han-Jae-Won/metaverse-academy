import { accountsEnabled, AccountError, handle, limit } from "@/lib/account/server";
import { clean } from "@/lib/clean";
import { addEntry, likeEntry, readGuestbook } from "@/lib/guestbook-server";
import { isHallId } from "@/lib/halls";

export const dynamic = "force-dynamic";

/** Like `handle`, but the guestbook also works (in memory) without a database. */
const respond = (fn: () => Promise<void>) => {
  const run = async () => {
    await fn();
    return Response.json({ entries: await readGuestbook() });
  };
  return accountsEnabled() ? handle(run) : run().catch((e) => {
    if (e instanceof AccountError) return Response.json({ error: e.message }, { status: e.status });
    throw e;
  });
};

/** Same per-visitor counting as accounts. A whole classroom can share one address, so there is room for 30 people. */
const limited = async (req: Request, action: string, max: number) => {
  if (accountsEnabled()) await limit(req, action, max, 10);
};

export async function GET() {
  return respond(async () => {});
}

export async function POST(req: Request) {
  return respond(async () => {
    const body = (await req.json().catch(() => null)) as { name?: unknown; hall?: unknown; text?: unknown } | null;
    const text = clean(String(body?.text ?? ""), 80);
    if (!text) throw new AccountError(400, "내용을 입력해 주세요.");
    await limited(req, "guestbook-write", 30);
    await addEntry(clean(String(body?.name ?? ""), 12) || "학생", isHallId(body?.hall) ? body.hall : "conversation", text);
  });
}

export async function PATCH(req: Request) {
  return respond(async () => {
    const body = (await req.json().catch(() => null)) as { id?: unknown } | null;
    if (typeof body?.id !== "string" || !body.id) throw new AccountError(400, "어떤 글인지 알 수 없어요.");
    await limited(req, "guestbook-like", 100);
    await likeEntry(body.id);
  });
}
