import { NextResponse } from "next/server";
import { HALL_IDS, isHallId, type HallId } from "@/lib/halls";

export const dynamic = "force-dynamic";

/**
 * Lightweight live visitor registry for:
 *  - Metamoa (metamoa.com) visitor API polling (GET /api/presence)
 *  - Entrance page & Portal hall occupancy badges
 *
 * Uses an in-memory TTL map per serverless instance (60s window) with CORS enabled.
 * When Supabase Realtime is configured on the client, real-time cross-instance counts
 * are additionally synced via the "metaverse-academy:lobby" Presence channel.
 */
const TTL_MS = 65_000;
const sessions = new Map<string, { hall: HallId; at: number }>();

function pruneAndCount() {
  const now = Date.now();
  const halls: Record<HallId, number> = {
    conversation: 0,
    coding: 0,
    zoo: 0,
    meditation: 0,
    info: 0,
    trend: 0,
    news: 0,
    cooking: 0,
    tour: 0,
  };
  for (const [id, entry] of sessions) {
    if (now - entry.at > TTL_MS) sessions.delete(id);
    else halls[entry.hall]++;
  }
  let total = 0;
  let busiestHall: HallId = "conversation";
  let best = -1;
  for (const h of HALL_IDS) {
    total += halls[h];
    if (halls[h] > best) {
      best = halls[h];
      busiestHall = h;
    }
  }
  return {
    service: "metaverse-academy",
    online: total,
    total,
    count: total,
    halls,
    busiestHall,
    updatedAt: new Date(now).toISOString(),
  };
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function GET() {
  return NextResponse.json(pruneAndCount(), { headers: CORS });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { id?: string; hall?: string };
    const id = typeof body.id === "string" ? body.id.slice(0, 32) : "";
    if (id && isHallId(body.hall)) {
      sessions.set(id, { hall: body.hall, at: Date.now() });
    }
  } catch {}
  return NextResponse.json(pruneAndCount(), { headers: CORS });
}
