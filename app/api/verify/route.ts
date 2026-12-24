import { handle, limit } from "@/lib/account/server";
import { findCertificate } from "@/lib/account/progress-server";

export const dynamic = "force-dynamic";

/** Is this certificate number registered with the academy? */
export async function GET(req: Request) {
  return handle(async () => {
    await limit(req, "verify", 60, 10);
    return Response.json(await findCertificate(new URL(req.url).searchParams.get("s") ?? ""));
  });
}
