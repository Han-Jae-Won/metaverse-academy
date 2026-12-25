"use client";

import { useAdventure } from "./adventure";
import type { Landmark } from "./landmarks";
import { useStore } from "./store";

/** Postcards made from a photo at a landmark. Pictures stay on this device; only which places have one is saved with the account. */
export const POSTCARD_REWARD = 5;
export const MESSAGE_MAX = 45;
export const ALBUM_MAX = 60;

export type CardStyle = {
  id: string;
  name: string;
  /** 0: everyone has it. */
  price: number;
  paper: string;
  ink: string;
  sub: string;
  edge: "plain" | "airmail" | "film" | "double";
  /** Border colours, and little pictures scattered along the edge. */
  accents: string[];
  sprinkle?: string[];
};

export const CARD_STYLES: CardStyle[] = [
  { id: "classic", name: "기본", price: 0, paper: "#fffdf7", ink: "#1e293b", sub: "#64748b", edge: "plain", accents: ["#e7dfcc"] },
  { id: "airmail", name: "항공 우편", price: 0, paper: "#fdfaf0", ink: "#1e3a5f", sub: "#5b6b80", edge: "airmail", accents: ["#d64545", "#2f5fa8"] },
  { id: "film", name: "필름", price: 30, paper: "#1c1b1a", ink: "#fef3c7", sub: "#c9bfa5", edge: "film", accents: ["#f5efe0"] },
  { id: "blossom", name: "벚꽃", price: 40, paper: "#fff1f5", ink: "#831843", sub: "#a8557a", edge: "plain", accents: ["#f9b8cf"], sprinkle: ["🌸", "🌸", "🌷"] },
  { id: "ocean", name: "바다", price: 40, paper: "#e8f6fb", ink: "#0c4a6e", sub: "#3f7894", edge: "plain", accents: ["#7cc7e0"], sprinkle: ["🐚", "🐬", "⛵"] },
  { id: "night", name: "별밤", price: 60, paper: "#1e2348", ink: "#f8fafc", sub: "#b9c0e6", edge: "plain", accents: ["#5a63a8"], sprinkle: ["⭐", "🌙", "✨"] },
  { id: "royal", name: "황금 액자", price: 100, paper: "#fffaeb", ink: "#713f12", sub: "#99702f", edge: "double", accents: ["#c8962e", "#e9c46a"] },
];

/** What a bought style is called in the list of things you own. */
export const styleItem = (id: string) => `card-${id}`;
export const hasStyle = (s: CardStyle, owned: string[]) => s.price === 0 || owned.includes(styleItem(s.id));

/** Saving a card pays once for each landmark. */
export function rewardPostcard(l: Landmark) {
  const { postcards } = useAdventure.getState();
  if (postcards.includes(l.id)) return false;
  useAdventure.setState({ postcards: [...postcards, l.id] });
  useStore.getState().addCoins(POSTCARD_REWARD, `${l.name} 첫 엽서! 💌`);
  return true;
}
