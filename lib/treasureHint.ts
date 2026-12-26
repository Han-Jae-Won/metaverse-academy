/**
 * Step-by-step English direction and distance hints for the daily treasure hunt.
 */
export type TreasureHint = {
  distance: number;
  en: string;
  ko: string;
  tier: "very-close" | "close" | "mid" | "far";
};

function directionEn(dx: number, dz: number): [string, string] {
  const ns = Math.abs(dz) > 2 ? (dz < 0 ? "north" : "south") : "";
  const ew = Math.abs(dx) > 2 ? (dx > 0 ? "east" : "west") : "";
  const en = [ns, ew].filter(Boolean).join("-");
  const koMap: Record<string, string> = {
    north: "북쪽",
    south: "남쪽",
    east: "동쪽",
    west: "서쪽",
    "north-east": "북동쪽",
    "north-west": "북서쪽",
    "south-east": "남동쪽",
    "south-west": "남서쪽",
  };
  return [en || "here", koMap[en] || "바로 앞"];
}

export function getTreasureHint(from: [number, number], to: [number, number]): TreasureHint {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const distance = Math.hypot(dx, dz);
  const [dirEn, dirKo] = directionEn(dx, dz);

  if (distance <= 6) {
    return { distance, tier: "very-close", en: "Very close! Look right around you.", ko: "아주 가까워요! 바로 주위를 보세요." };
  }
  if (distance <= 18) {
    return { distance, tier: "close", en: `Getting closer! Go ${dirEn}.`, ko: `가까워지고 있어요! ${dirKo}으로 가 보세요.` };
  }
  if (distance <= 40) {
    return { distance, tier: "mid", en: `Keep going ${dirEn}. It's not too far.`, ko: `${dirKo}으로 계속 가 보세요. 멀지 않아요.` };
  }
  return { distance, tier: "far", en: `Far away! Head ${dirEn}.`, ko: `아직 멀어요! ${dirKo}으로 향해 보세요.` };
}
