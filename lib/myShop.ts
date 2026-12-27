/** The learner's own lemonade cart in the plaza of the economy hall. Parts open with stars earned in its games. */
export type ShopSlot = "awning" | "sign" | "side" | "lights";
/** `need`: stars in all, counting the best of each game. */
export type ShopPart = { id: string; name: string; need: number };
export type ShopStyle = Record<ShopSlot, string>;

const part = (id: string, name: string, need: number): ShopPart => ({ id, name, need });
export const SHOP_PARTS: Record<ShopSlot, { name: string; parts: ShopPart[] }> = {
  awning: { name: "지붕", parts: [part("lemon", "레몬", 0), part("mint", "박하", 0), part("berry", "딸기", 3), part("sky", "하늘", 7), part("gold", "금빛", 18)] },
  sign: { name: "간판", parts: [part("lemon", "레몬", 0), part("star", "별", 2), part("heart", "하트", 5), part("coin", "큰 동전", 12)] },
  side: { name: "가게 옆", parts: [part("none", "비워 두기", 0), part("pots", "꽃 화분", 4), part("table", "손님 식탁", 9), part("dog", "강아지", 14), part("snowman", "과일 눈사람", 21)] },
  lights: { name: "장식", parts: [part("none", "없음", 0), part("flags", "깃발 줄", 6), part("bulbs", "꼬마전구", 10), part("balloons", "풍선", 16)] },
};
export const SHOP_SLOTS = Object.keys(SHOP_PARTS) as ShopSlot[];
export const AWNINGS: Record<string, string> = { lemon: "#f5cf2e", mint: "#5fb59a", berry: "#d8576f", sky: "#5a9fd4", gold: "#c9982a" };
export const PLAIN_SHOP: ShopStyle = { awning: "lemon", sign: "lemon", side: "none", lights: "none" };

/** Only parts that exist and are open, whatever was saved. */
export function shopWith(style: Partial<ShopStyle> | undefined, stars: number): ShopStyle {
  const out = { ...PLAIN_SHOP };
  for (const slot of SHOP_SLOTS) {
    const want = style?.[slot];
    if (want && SHOP_PARTS[slot].parts.some((p) => p.id === want && p.need <= stars)) out[slot] = want;
  }
  return out;
}
/** Every part, by a name that makes sense on its own ("딸기 지붕"). */
const NAMED = SHOP_SLOTS.flatMap((slot) => SHOP_PARTS[slot].parts.map((p) => ({ ...p, name: slot === "awning" || slot === "sign" ? `${p.name} ${SHOP_PARTS[slot].name}` : p.name })));
/** Parts that opened between two star counts. */
export const partsBetween = (from: number, to: number) => NAMED.filter((p) => p.need > from && p.need <= to);
/** The next one to look forward to. */
export const nextPart = (stars: number) => NAMED.filter((p) => p.need > stars).sort((a, b) => a.need - b.need)[0];
