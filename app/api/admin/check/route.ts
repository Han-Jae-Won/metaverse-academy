import { NextResponse } from "next/server";
import { checkAdmin } from "@/lib/content-server";

export async function POST(req: Request) {
  if (!process.env.ADMIN_PASSWORD) return NextResponse.json({ ok: false, reason: "not_configured" }, { status: 503 });
  return NextResponse.json({ ok: checkAdmin(req) }, { status: checkAdmin(req) ? 200 : 401 });
}
