import { handle, replaceCode, requireAccount } from "@/lib/account/server";

export const dynamic = "force-dynamic";

export async function POST() {
  return handle(async () => Response.json(await replaceCode(await requireAccount())));
}
