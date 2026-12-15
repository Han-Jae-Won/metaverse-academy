export type HatId = "none" | "grad" | "santa" | "crown" | "cap" | "beanie";

export type ShopItem =
  | { id: string; kind: "hat"; hat: HatId; name: string; price: number; emoji: string }
  | { id: string; kind: "color"; color: string; name: string; price: number; emoji: string };

export const SHOP_ITEMS: ShopItem[] = [
  { id: "hat-cap", kind: "hat", hat: "cap", name: "야구모자", price: 30, emoji: "🧢" },
  { id: "hat-beanie", kind: "hat", hat: "beanie", name: "털모자", price: 40, emoji: "🧶" },
  { id: "hat-santa", kind: "hat", hat: "santa", name: "산타모자", price: 60, emoji: "🎅" },
  { id: "hat-grad", kind: "hat", hat: "grad", name: "학사모", price: 80, emoji: "🎓" },
  { id: "hat-crown", kind: "hat", hat: "crown", name: "왕관", price: 200, emoji: "👑" },
  { id: "color-mint", kind: "color", color: "#5eead4", name: "민트", price: 20, emoji: "🟢" },
  { id: "color-pink", kind: "color", color: "#f9a8d4", name: "핑크", price: 20, emoji: "🩷" },
  { id: "color-purple", kind: "color", color: "#a78bfa", name: "보라", price: 20, emoji: "🟣" },
  { id: "color-gold", kind: "color", color: "#facc15", name: "황금", price: 120, emoji: "🌟" },
  { id: "color-black", kind: "color", color: "#334155", name: "밤하늘", price: 50, emoji: "⚫" },
];

export const FREE_COLORS = ["#60a5fa", "#f87171", "#fb923c", "#4ade80"];

export const REWARDS = {
  lessonComplete: 20,
  courseComplete: 100,
};
