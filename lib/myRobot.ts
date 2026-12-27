/** The robot in the plaza of the AI hall, dressed by the learner. Parts open as activities are finished. */
export type RobotSlot = "color" | "head" | "eyes" | "chest";
/** `need`: how many activities must be finished first. */
export type RobotPart = { id: string; name: string; need: number };
export type RobotStyle = Record<RobotSlot, string>;

const part = (id: string, name: string, need: number): RobotPart => ({ id, name, need });
export const ROBOT_PARTS: Record<RobotSlot, { name: string; parts: RobotPart[] }> = {
  color: { name: "색", parts: [part("sea", "바다", 0), part("orange", "귤", 0), part("leaf", "잎새", 1), part("berry", "산딸기", 4), part("gold", "금빛", 9)] },
  head: { name: "머리", parts: [part("antenna", "안테나", 0), part("sprout", "새싹", 2), part("fan", "프로펠러", 5), part("grad", "학사모", 8), part("crown", "왕관", 11)] },
  eyes: { name: "눈", parts: [part("round", "동글동글", 0), part("smile", "웃는 눈", 1), part("wink", "윙크", 6), part("star", "별 눈", 10)] },
  chest: { name: "가슴 화면", parts: [part("net", "생각 그물", 0), part("heart", "하트", 3), part("bolt", "번개", 7), part("bars", "소리 막대", 9)] },
};
export const ROBOT_SLOTS = Object.keys(ROBOT_PARTS) as RobotSlot[];
export const ROBOT_TONES: Record<string, string> = { sea: "#2b6f8f", orange: "#d9772b", leaf: "#3d8a55", berry: "#b83a5e", gold: "#c79a2b" };
export const PLAIN_ROBOT: RobotStyle = { color: "sea", head: "antenna", eyes: "round", chest: "net" };

/** Only parts that exist and are open, whatever was saved. */
export function wearing(style: RobotStyle, done: number): RobotStyle {
  const out = { ...PLAIN_ROBOT };
  for (const slot of ROBOT_SLOTS) if (ROBOT_PARTS[slot].parts.some((p) => p.id === style[slot] && p.need <= done)) out[slot] = style[slot];
  return out;
}
/** Parts that open with exactly this many finished activities. */
export const partsAt = (done: number) => ROBOT_SLOTS.flatMap((slot) => ROBOT_PARTS[slot].parts.filter((p) => p.need === done));
