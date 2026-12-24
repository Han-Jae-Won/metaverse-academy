import { NextResponse } from "next/server";
import { hasPersonalInfo, soundsDistressed, type FriendResponse } from "@/lib/ai-friend";
import { askFriend, friendEnabled, overLimit, RequestSchema } from "@/lib/ai-friend-server";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

const send = (body: FriendResponse, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function GET() {
  return NextResponse.json({ enabled: friendEnabled() }, { headers: { "Cache-Control": "no-store" } });
}

/** Browsers always send Origin on a POST, so other sites and simple scripts stop here. */
function sameSite(req: Request) {
  try {
    return new URL(req.headers.get("origin") ?? "").host === req.headers.get("host");
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!friendEnabled()) return send({ kind: "error", message: "AI 친구는 아직 준비 중이에요." }, 404);
  if (!sameSite(req)) return send({ kind: "error", message: "허용되지 않은 요청이에요." }, 403);

  const parsed = RequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return send({ kind: "error", message: "메시지를 다시 확인해 주세요." }, 400);
  const input = parsed.data;

  // These two are decided here, so the message never leaves for the AI company.
  if (soundsDistressed(input.text)) return send({ kind: "care" });
  if ([input.text, ...input.history.map((h) => h.text)].some(hasPersonalInfo)) {
    return send({ kind: "notice", message: "🔒 전화번호, 이메일, 주소 링크 같은 개인정보는 보내지 않았어요. 빼고 다시 써 주세요." });
  }

  const who = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (overLimit(who)) return send({ kind: "error", message: "너무 많이 이야기했어요. 조금 쉬었다가 다시 만나요!" }, 429);

  return send(await askFriend(input));
}
