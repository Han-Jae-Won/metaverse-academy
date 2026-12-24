import { handle, limit, login, logout } from "@/lib/account/server";

export const dynamic = "force-dynamic";
/** Next to the database in Seoul. */
export const preferredRegion = "icn1";

export async function POST(req: Request) {
  return handle(async () => {
    await limit(req, "login", 100, 10);
    const body = (await req.json().catch(() => null)) as { code?: unknown } | null;
    return Response.json(await login(body?.code));
  });
}

export async function DELETE() {
  return handle(async () => {
    await logout();
    return Response.json({ ok: true });
  });
}
