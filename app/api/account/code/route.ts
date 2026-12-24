import { handle, replaceCode, requireAccount } from "@/lib/account/server";

export const dynamic = "force-dynamic";
/** Next to the database in Seoul. */
export const preferredRegion = "icn1";

export async function POST() {
  return handle(async () => Response.json(await replaceCode(await requireAccount())));
}
