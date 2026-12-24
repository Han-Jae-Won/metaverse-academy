import { accountsEnabled, createAccount, deleteAccount, handle, limit, requireAccount } from "@/lib/account/server";

export const dynamic = "force-dynamic";

/** Is saving to the server available on this deployment? */
export async function GET() {
  return Response.json({ enabled: accountsEnabled() });
}

export async function POST(req: Request) {
  return handle(async () => {
    await limit(req, "create", 100, 60);
    const body = (await req.json().catch(() => null)) as { invite?: unknown } | null;
    return Response.json(await createAccount(body?.invite));
  });
}

export async function DELETE() {
  return handle(async () => {
    await deleteAccount(await requireAccount());
    return Response.json({ ok: true });
  });
}
