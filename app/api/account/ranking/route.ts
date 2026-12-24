import { currentAccount, handle, requireAccount } from "@/lib/account/server";
import { readRanking, setRanked } from "@/lib/account/progress-server";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => Response.json(await readRanking(await currentAccount())));
}

/** Join or leave the public ranking. */
export async function PUT(req: Request) {
  return handle(async () => {
    const id = await requireAccount();
    const body = (await req.json().catch(() => null)) as { join?: unknown } | null;
    await setRanked(id, body?.join === true);
    return Response.json(await readRanking(id));
  });
}
