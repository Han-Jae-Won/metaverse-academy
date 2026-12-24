import { handle, readSave, requireAccount, writeSave } from "@/lib/account/server";

export const dynamic = "force-dynamic";
/** Next to the database in Seoul. */
export const preferredRegion = "icn1";

export async function GET() {
  return handle(async () => Response.json(await readSave(await requireAccount())));
}

export async function PUT(req: Request) {
  return handle(async () => {
    const result = await writeSave(await requireAccount(), await req.json().catch(() => null));
    return result.ok ? Response.json({ rev: result.rev }) : Response.json(result.current, { status: 409 });
  });
}
