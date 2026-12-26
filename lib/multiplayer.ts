"use client";

import { create } from "zustand";
import { createClient, type RealtimeChannel } from "@supabase/supabase-js";
import { clean } from "./clean";
import type { HatId, Look } from "./shop";
import type { Emote } from "./store";
import { friendFireworks } from "./fireworks";

/**
 * Multiplayer for the campus.
 *
 * - With NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY set, everyone on the site shares one
 *   Supabase Realtime channel (presence for who is here, broadcast for movement/chat/emotes).
 * - Without them it falls back to a BroadcastChannel, which only connects tabs of the same browser.
 *   That is enough to try the feature locally.
 */

export type PeerProfile = { name: string; color: string; hat: HatId; look?: Look; status?: string };
export type PeerPos = { x: number; z: number; h: number; m: number }; // m = moving speed 0..1
export type ChatLine = { id: string; from: string; name: string; text: string; at: number };

type Msg =
  | { t: "hello"; id: string; profile: PeerProfile; pos: PeerPos }
  | { t: "pos"; id: string; pos: PeerPos }
  | { t: "profile"; id: string; profile: PeerProfile }
  | { t: "chat"; id: string; line: ChatLine }
  | { t: "emote"; id: string; emote: Exclude<Emote, null> }
  | { t: "fireworks"; id: string; seed: number }
  | { t: "notes"; id: string; inst: string; notes: [number, number][] }
  | { t: "bye"; id: string };

/** Latest network position per peer. Read every frame by RemotePlayers (kept out of React state). */
export const peerPositions = new Map<string, PeerPos & { at: number }>();

/** Who plays the notes that friends make on the stage. Set by lib/band.ts, which checks them first. */
export const friendNotes: { current: ((id: string, inst: unknown, notes: unknown) => void) | null } = { current: null };

/** My own position, written every frame by Player. */
export const myPos: PeerPos = { x: 0, z: 13, h: Math.PI, m: 0 };

type PeersState = {
  myId: string;
  mode: "supabase" | "local" | "off";
  connected: boolean;
  peers: Record<string, PeerProfile & { emote: Emote; emoteAt: number; bubble: string | null; bubbleAt: number }>;
  chat: ChatLine[];
  /** People I hid, by id. Kept until this tab closes, which is also how long their id lasts. */
  hidden: Record<string, true>;
};

export const usePeers = create<PeersState>(() => ({
  myId: "",
  mode: "off",
  connected: false,
  peers: {},
  chat: [],
  hidden: {},
}));

const MAX_CHAT = 50;
export const MAX_CHAT_LEN = 80;
const POS_HZ = 10;
const STALE_MS = 15000;

function clientId() {
  // Per tab, so two tabs in one browser are two students.
  let id = sessionStorage.getItem("ma-client-id");
  if (!id) {
    id = Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem("ma-client-id", id);
  }
  return id;
}

const HIDDEN_KEY = "ma-hidden-peers";

function readHidden(): Record<string, true> {
  try {
    return JSON.parse(sessionStorage.getItem(HIDDEN_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function setHidden(hidden: Record<string, true>) {
  sessionStorage.setItem(HIDDEN_KEY, JSON.stringify(hidden));
  usePeers.setState({ hidden });
}

/** Stop seeing what this person says, plays or is called. Only on this screen; they are not told. */
export function hidePeer(id: string) {
  const { chat, peers, hidden } = usePeers.getState();
  setHidden({ ...hidden, [id]: true });
  usePeers.setState({
    chat: chat.filter((c) => c.from !== id),
    peers: peers[id] ? { ...peers, [id]: { ...peers[id], bubble: null, emote: null } } : peers,
  });
}

export const showAllPeers = () => setHidden({});

/** Names and badges come straight from other browsers, so they are checked like chat. */
const safeProfile = (p: PeerProfile): PeerProfile => ({
  ...p,
  name: clean(String(p.name ?? ""), 12),
  status: p.status ? clean(String(p.status), 40) : undefined,
});

type Transport = { send: (m: Msg) => void; close: () => void };

function supabaseTransport(room: string, id: string, onMsg: (m: Msg) => void, onPresence: (ids: Set<string>) => void, onStatus: (ok: boolean) => void, profile: () => PeerProfile): Transport {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    realtime: { params: { eventsPerSecond: 30 } },
  });
  const ch: RealtimeChannel = sb.channel(`metaverse-academy:${room}`, {
    config: { broadcast: { self: false }, presence: { key: id } },
  });
  ch.on("broadcast", { event: "m" }, ({ payload }) => onMsg(payload as Msg));
  ch.on("presence", { event: "sync" }, () => onPresence(new Set(Object.keys(ch.presenceState()))));
  ch.subscribe(async (status) => {
    onStatus(status === "SUBSCRIBED");
    if (status === "SUBSCRIBED") await ch.track({ ...profile() });
  });
  return {
    send: (m) => void ch.send({ type: "broadcast", event: "m", payload: m }),
    close: () => {
      void ch.untrack();
      void sb.removeChannel(ch);
    },
  };
}

function localTransport(room: string, onMsg: (m: Msg) => void, onStatus: (ok: boolean) => void): Transport {
  const bc = new BroadcastChannel(`metaverse-academy-${room}`);
  bc.onmessage = (e) => onMsg(e.data as Msg);
  onStatus(true);
  return { send: (m) => bc.postMessage(m), close: () => bc.close() };
}

let transport: Transport | null = null;
let timers: ReturnType<typeof setInterval>[] = [];
let myProfile: PeerProfile = { name: "", color: "#60a5fa", hat: "none" };

export function isSupabaseConfigured() {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function connect(profile: PeerProfile, room: string) {
  if (transport) return;
  myProfile = profile;
  const id = clientId();
  const mode = isSupabaseConfigured() ? "supabase" : "local";
  usePeers.setState({ myId: id, mode, peers: {}, chat: [], hidden: readHidden() });

  const hello = () => transport?.send({ t: "hello", id, profile: myProfile, pos: { ...myPos } });

  const onMsg = (m: Msg) => {
    if (m.id === id) return;
    const st = usePeers.getState();
    const now = Date.now();
    if (st.hidden[m.id] && (m.t === "chat" || m.t === "emote" || m.t === "fireworks" || m.t === "notes")) return;
    switch (m.t) {
      case "hello":
      case "profile": {
        const known = !!st.peers[m.id];
        usePeers.setState({
          peers: {
            ...st.peers,
            [m.id]: { ...(st.peers[m.id] ?? { emote: null, emoteAt: 0, bubble: null, bubbleAt: 0 }), ...safeProfile(m.profile) },
          },
        });
        if (m.t === "hello") {
          peerPositions.set(m.id, { ...m.pos, at: now });
          if (!known) hello(); // introduce myself back to the newcomer
        }
        break;
      }
      case "pos":
        peerPositions.set(m.id, { ...m.pos, at: now });
        if (!st.peers[m.id]) hello(); // we missed their hello; ask again
        break;
      case "chat": {
        const p = st.peers[m.id];
        // The sender's own id and known name, so a message can't be signed with someone else's.
        const line: ChatLine = {
          id: `${m.id}-${m.line.id}`,
          from: m.id,
          name: p?.name || clean(String(m.line.name ?? ""), 12) || "학생",
          text: clean(String(m.line.text ?? ""), MAX_CHAT_LEN),
          at: now,
        };
        usePeers.setState({
          chat: [...st.chat, line].slice(-MAX_CHAT),
          peers: p ? { ...st.peers, [m.id]: { ...p, bubble: line.text, bubbleAt: now } } : st.peers,
        });
        break;
      }
      case "emote": {
        const p = st.peers[m.id];
        if (p) usePeers.setState({ peers: { ...st.peers, [m.id]: { ...p, emote: m.emote, emoteAt: now } } });
        break;
      }
      case "fireworks":
        if (st.peers[m.id]) friendFireworks(m.seed, st.peers[m.id].name);
        break;
      case "notes":
        if (st.peers[m.id]) friendNotes.current?.(m.id, m.inst, m.notes);
        break;
      case "bye":
        removePeer(m.id);
        break;
    }
  };

  const onPresence = (ids: Set<string>) => {
    for (const pid of Object.keys(usePeers.getState().peers)) if (!ids.has(pid)) removePeer(pid);
  };

  const onStatus = (ok: boolean) => {
    usePeers.setState({ connected: ok });
    if (ok) hello();
  };

  transport =
    mode === "supabase" ? supabaseTransport(room, id, onMsg, onPresence, onStatus, () => myProfile) : localTransport(room, onMsg, onStatus);

  // Movement: send at POS_HZ while moving, plus a slow heartbeat while idle.
  let last = "";
  let lastSent = 0;
  timers.push(
    setInterval(() => {
      const key = `${myPos.x.toFixed(2)},${myPos.z.toFixed(2)},${myPos.h.toFixed(2)},${myPos.m > 0.05 ? 1 : 0}`;
      const now = Date.now();
      if (key !== last || now - lastSent > 3000) {
        last = key;
        lastSent = now;
        transport?.send({ t: "pos", id, pos: { ...myPos } });
      }
    }, 1000 / POS_HZ),
  );
  // Drop peers that went silent (closed laptop, lost network).
  timers.push(
    setInterval(() => {
      const now = Date.now();
      for (const pid of Object.keys(usePeers.getState().peers)) {
        const p = peerPositions.get(pid);
        if (!p || now - p.at > STALE_MS) removePeer(pid);
      }
    }, 5000),
  );

  window.addEventListener("pagehide", disconnect);
}

function removePeer(pid: string) {
  const st = usePeers.getState();
  if (!st.peers[pid]) return;
  const peers = { ...st.peers };
  delete peers[pid];
  peerPositions.delete(pid);
  usePeers.setState({ peers });
}

export function disconnect() {
  const { myId } = usePeers.getState();
  transport?.send({ t: "bye", id: myId });
  transport?.close();
  transport = null;
  timers.forEach(clearInterval);
  timers = [];
  peerPositions.clear();
  usePeers.setState({ connected: false, peers: {} });
  window.removeEventListener("pagehide", disconnect);
}

export function updateProfile(profile: PeerProfile) {
  myProfile = profile;
  const { myId } = usePeers.getState();
  transport?.send({ t: "profile", id: myId, profile });
}

export function sendChat(text: string) {
  const safe = clean(text, MAX_CHAT_LEN);
  if (!safe) return;
  const { myId, chat } = usePeers.getState();
  const line: ChatLine = { id: Math.random().toString(36).slice(2), from: myId, name: myProfile.name, text: safe, at: Date.now() };
  usePeers.setState({ chat: [...chat, line].slice(-MAX_CHAT) });
  transport?.send({ t: "chat", id: myId, line });
  return line;
}

export function sendEmote(emote: Exclude<Emote, null>) {
  const { myId } = usePeers.getState();
  transport?.send({ t: "emote", id: myId, emote });
}

/** Let everyone else on campus see the fireworks I lit. */
export function sendFireworks(seed: number) {
  const { myId } = usePeers.getState();
  transport?.send({ t: "fireworks", id: myId, seed });
}

/** Let everyone else on campus hear what I play on the stage. */
export function sendNotes(inst: string, notes: [number, number][]) {
  const { myId } = usePeers.getState();
  transport?.send({ t: "notes", id: myId, inst, notes });
}
