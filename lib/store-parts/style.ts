import type { HatId, LookSlot } from "../shop";
import type { Style } from "./saved";

export type StyleActions = {
  setProfile: (name: string, bodyColor: string) => void;
  ensureGuestName: () => string;
  rename: (name: string) => void;
  setHat: (hat: HatId) => void;
  setLook: (slot: LookSlot, value: string) => void;
  editRoom: (change: Partial<Pick<Style, "roomItems" | "roomLayout" | "roomStyle">>) => void;
  setBodyColor: (c: string) => void;
};

type Get = () => Style & { showToast: (msg: string) => void };

/** `set` takes only this part's fields, so a change here can't touch progress or coins. */
export const styleActions = (set: (change: Partial<Style>) => void, get: Get): StyleActions => ({
  setProfile: (name, bodyColor) => set({ name, bodyColor, isGuest: false }),
  ensureGuestName: () => {
    const cur = get().name;
    if (cur) return cur;
    const guest = `새싹_${Math.floor(100 + Math.random() * 900)}`;
    const palette = ["#60a5fa", "#f87171", "#fb923c", "#4ade80"];
    const color = palette[Math.floor(Math.random() * palette.length)];
    set({ name: guest, bodyColor: color, isGuest: true });
    return guest;
  },
  rename: (name) => {
    const clean = name.trim().slice(0, 12);
    if (!clean) return;
    set({ name: clean, isGuest: false });
    get().showToast(`닉네임을 "${clean}"(으)로 바꿨어요 ✨`);
  },
  setHat: (hat) => set({ hat }),
  setLook: (slot, value) => set({ look: { ...get().look, [slot]: value } }),
  editRoom: (change) => set(change),
  setBodyColor: (bodyColor) => set({ bodyColor }),
});
