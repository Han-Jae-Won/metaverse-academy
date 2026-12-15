import { NextResponse } from "next/server";
import { blobConfigured, checkAdmin, getContent, resetContent, saveContent } from "@/lib/content-server";
import { normalizeContent, validateContent, type Content } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await getContent(), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("content read failed", e);
    return NextResponse.json({ error: "read_failed" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  if (!checkAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!blobConfigured()) return NextResponse.json({ errors: ["저장소(Vercel Blob)가 연결되지 않았어요."] }, { status: 500 });
  let body: Content;
  try {
    body = (await req.json()) as Content;
  } catch {
    return NextResponse.json({ errors: ["JSON 형식이 아니에요."] }, { status: 400 });
  }
  const content = normalizeContent(body);
  const errors = validateContent(content);
  if (errors.length) return NextResponse.json({ errors }, { status: 400 });
  await saveContent(content);
  return NextResponse.json({ ok: true });
}

/** Back to the built-in courses. */
export async function DELETE(req: Request) {
  if (!checkAdmin(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (blobConfigured()) await resetContent();
  return NextResponse.json({ ok: true });
}
