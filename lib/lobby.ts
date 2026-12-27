"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { createClient, type RealtimeChannel } from "@supabase/supabase-js";
import { HALL_IDS, type HallId } from "./halls";
import { isSupabaseConfigured } from "./multiplayer";

/**
 * Tracks live visitor counts across all 7 halls for:
 *  - Entrance page hall cards ("🟢 N명 접속 중", "🔥 북적이는 중")
 *  - Portal panel inside campus
 *  - Metamoa live visitor API (/api/presence)
 *
 * Uses Supabase Realtime Presence on a lightweight global channel ("metaverse-academy:lobby")
 * when configured, plus /api/presence heartbeat + BroadcastChannel fallback for local dev.
 */

export type HallCounts = Record<HallId, number>;

function emptyCounts(): HallCounts {
  return { conversation: 0, coding: 0, zoo: 0, meditation: 0, info: 0, trend: 0, news: 0, cooking: 0, tour: 0 };
}

type LobbyState = {
  counts: HallCounts;
  total: number;
  busiest: HallId | null;
  setCounts: (counts: HallCounts) => void;
};

export const useLobby = create<LobbyState>((set) => ({
  counts: emptyCounts(),
  total: 0,
  busiest: null,
  setCounts: (counts) => {
    let total = 0;
    let busiest: HallId | null = null;
    let best = 0;
    for (const id of HALL_IDS) {
      const n = counts[id] ?? 0;
      total += n;
      if (n > best) {
        best = n;
        busiest = id;
      }
    }
    set({ counts, total, busiest });
  },
}));

let lobbyCh: RealtimeChannel | null = null;
let lobbySb: ReturnType<typeof createClient> | null = null;
let heartbeatTimer: ReturnType<typeof setInterval> | null = null;

function tabId() {
  if (typeof sessionStorage === "undefined") return "anon";
  let id = sessionStorage.getItem("ma-client-id");
  if (!id) {
    id = Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem("ma-client-id", id);
  }
  return id;
}

/** Called when entering a hall: registers presence in the global lobby & pings /api/presence for Metamoa API. */
export function joinLobby(hallId: HallId) {
  leaveLobby();
  const id = tabId();

  // 1) Ping Vercel /api/presence immediately + every 25s
  const ping = () => {
    void fetch("/api/presence", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, hall: hallId }),
      keepalive: true,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.halls && !isSupabaseConfigured()) useLobby.getState().setCounts({ ...emptyCounts(), ...d.halls });
      })
      .catch(() => {});
  };
  ping();
  heartbeatTimer = setInterval(ping, 25_000);

  // 2) Supabase global lobby presence (real-time across all serverless instances)
  if (isSupabaseConfigured()) {
    lobbySb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    lobbyCh = lobbySb.channel("metaverse-academy:lobby", { config: { presence: { key: id } } });
    lobbyCh.on("presence", { event: "sync" }, () => {
      if (!lobbyCh) return;
      const next = emptyCounts();
      const state = lobbyCh.presenceState<{ hall?: HallId }>();
      for (const metas of Object.values(state)) {
        const h = metas[0]?.hall;
        if (h && h in next) next[h]++;
      }
      useLobby.getState().setCounts(next);
    });
    lobbyCh.subscribe(async (status) => {
      if (status === "SUBSCRIBED" && lobbyCh) await lobbyCh.track({ hall: hallId });
    });
  }
}

export function leaveLobby() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
  if (lobbyCh && lobbySb) {
    void lobbyCh.untrack();
    void lobbySb.removeChannel(lobbyCh);
    lobbyCh = null;
    lobbySb = null;
  }
}

/** Hook for entrance page (/) or PortalPanel to observe live counts per hall. */
export function useLobbyCounts() {
  const counts = useLobby((s) => s.counts);
  const total = useLobby((s) => s.total);
  const busiest = useLobby((s) => s.busiest);

  useEffect(() => {
    let active = true;
    const pull = async () => {
      try {
        const r = await fetch("/api/presence", { cache: "no-store" });
        if (!r.ok || !active) return;
        const d = await r.json();
        if (d?.halls) useLobby.getState().setCounts({ ...emptyCounts(), ...d.halls });
      } catch {}
    };
    void pull();

    // If Supabase is configured and we're on the entrance page (not yet joined), listen read-only.
    let sb: ReturnType<typeof createClient> | null = null;
    let ch: RealtimeChannel | null = null;
    if (isSupabaseConfigured() && !lobbyCh) {
      sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
      ch = sb.channel("metaverse-academy:lobby");
      ch.on("presence", { event: "sync" }, () => {
        if (!ch || !active) return;
        const next = emptyCounts();
        const state = ch.presenceState<{ hall?: HallId }>();
        for (const metas of Object.values(state)) {
          const h = metas[0]?.hall;
          if (h && h in next) next[h]++;
        }
        useLobby.getState().setCounts(next);
      });
      ch.subscribe();
    }

    const t = setInterval(pull, 20_000);
    return () => {
      active = false;
      clearInterval(t);
      if (ch && sb) void sb.removeChannel(ch);
    };
  }, []);

  return { counts, total, busiest };
}
