export type HatId = "none" | "grad" | "santa" | "crown" | "cap" | "beanie" | "pirate" | "wizard" | "flower" | "headphones" | "bunny" | "cowboy";

/** Extra slots beyond hat and colour. Empty string = nothing worn. */
export type LookSlot = "outfit" | "acc" | "pet" | "ride";
export type Look = Partial<Record<LookSlot, string>>;
export type EmoteId = "wave" | "jump" | "spin" | "clap" | "dance" | "heart" | "sit" | "cheer" | "bow";

export type ShopItem =
  | { id: string; kind: "hat"; hat: HatId; name: string; price: number; emoji: string }
  | { id: string; kind: "color"; color: string; name: string; price: number; emoji: string }
  | { id: string; kind: LookSlot; value: string; name: string; price: number; emoji: string; desc?: string }
  | { id: string; kind: "emote"; emote: EmoteId; name: string; price: number; emoji: string }
  | { id: string; kind: "room"; value: string; name: string; price: number; emoji: string; desc?: string };

export const SHOP_TABS: { id: ShopItem["kind"]; name: string; emoji: string }[] = [
  { id: "hat", name: "모자", emoji: "🎩" },
  { id: "color", name: "몸 색", emoji: "🎨" },
  { id: "outfit", name: "옷", emoji: "👔" },
  { id: "acc", name: "액세서리", emoji: "🕶️" },
  { id: "pet", name: "펫", emoji: "🐶" },
  { id: "ride", name: "탈것 색", emoji: "🚗" },
  { id: "emote", name: "이모트", emoji: "💃" },
  { id: "room", name: "공부방", emoji: "🪴" },
];

export const SHOP_ITEMS: ShopItem[] = [
  // hats
  { id: "hat-cap", kind: "hat", hat: "cap", name: "야구모자", price: 30, emoji: "🧢" },
  { id: "hat-beanie", kind: "hat", hat: "beanie", name: "털모자", price: 40, emoji: "🧶" },
  { id: "hat-flower", kind: "hat", hat: "flower", name: "꽃 화관", price: 45, emoji: "🌸" },
  { id: "hat-bunny", kind: "hat", hat: "bunny", name: "토끼 귀", price: 50, emoji: "🐰" },
  { id: "hat-headphones", kind: "hat", hat: "headphones", name: "헤드폰", price: 55, emoji: "🎧" },
  { id: "hat-santa", kind: "hat", hat: "santa", name: "산타모자", price: 60, emoji: "🎅" },
  { id: "hat-cowboy", kind: "hat", hat: "cowboy", name: "카우보이 모자", price: 70, emoji: "🤠" },
  { id: "hat-grad", kind: "hat", hat: "grad", name: "학사모", price: 80, emoji: "🎓" },
  { id: "hat-pirate", kind: "hat", hat: "pirate", name: "해적 모자", price: 90, emoji: "🏴‍☠️" },
  { id: "hat-wizard", kind: "hat", hat: "wizard", name: "마법사 모자", price: 120, emoji: "🧙" },
  { id: "hat-crown", kind: "hat", hat: "crown", name: "왕관", price: 200, emoji: "👑" },
  // body colours
  { id: "color-mint", kind: "color", color: "#5eead4", name: "민트", price: 20, emoji: "🟢" },
  { id: "color-pink", kind: "color", color: "#f9a8d4", name: "핑크", price: 20, emoji: "🩷" },
  { id: "color-purple", kind: "color", color: "#a78bfa", name: "보라", price: 20, emoji: "🟣" },
  { id: "color-sky", kind: "color", color: "#7dd3fc", name: "하늘", price: 20, emoji: "🩵" },
  { id: "color-lemon", kind: "color", color: "#fde047", name: "레몬", price: 25, emoji: "🍋" },
  { id: "color-coral", kind: "color", color: "#fb7185", name: "코랄", price: 25, emoji: "🪸" },
  { id: "color-forest", kind: "color", color: "#16a34a", name: "숲속", price: 30, emoji: "🌲" },
  { id: "color-white", kind: "color", color: "#f8fafc", name: "눈사람", price: 40, emoji: "⛄" },
  { id: "color-black", kind: "color", color: "#334155", name: "밤하늘", price: 50, emoji: "⚫" },
  { id: "color-gold", kind: "color", color: "#facc15", name: "황금", price: 120, emoji: "🌟" },
  // outfits
  { id: "outfit-tie", kind: "outfit", value: "tie", name: "넥타이", price: 30, emoji: "👔" },
  { id: "outfit-bowtie", kind: "outfit", value: "bowtie", name: "나비넥타이", price: 35, emoji: "🎀" },
  { id: "outfit-scarf", kind: "outfit", value: "scarf", name: "목도리", price: 40, emoji: "🧣" },
  { id: "outfit-lei", kind: "outfit", value: "lei", name: "하와이 꽃목걸이", price: 50, emoji: "🌺" },
  { id: "outfit-belt", kind: "outfit", value: "belt", name: "모험가 벨트", price: 55, emoji: "🪢" },
  { id: "outfit-medal", kind: "outfit", value: "medal", name: "금메달", price: 150, emoji: "🥇" },
  // accessories
  { id: "acc-glasses", kind: "acc", value: "glasses", name: "동그란 안경", price: 35, emoji: "👓" },
  { id: "acc-sunglasses", kind: "acc", value: "sunglasses", name: "선글라스", price: 45, emoji: "🕶️" },
  { id: "acc-backpack", kind: "acc", value: "backpack", name: "책가방", price: 50, emoji: "🎒" },
  { id: "acc-balloon", kind: "acc", value: "balloon", name: "풍선", price: 40, emoji: "🎈" },
  { id: "acc-cape", kind: "acc", value: "cape", name: "영웅 망토", price: 90, emoji: "🦸" },
  { id: "acc-wings", kind: "acc", value: "wings", name: "천사 날개", price: 150, emoji: "🪽" },
  // pets that follow you
  { id: "pet-chick", kind: "pet", value: "chick", name: "병아리", price: 60, emoji: "🐥", desc: "졸졸 따라와요" },
  { id: "pet-bunny", kind: "pet", value: "bunny", name: "토끼", price: 80, emoji: "🐇", desc: "깡충깡충" },
  { id: "pet-cat", kind: "pet", value: "cat", name: "고양이", price: 90, emoji: "🐈" },
  { id: "pet-dog", kind: "pet", value: "dog", name: "강아지", price: 90, emoji: "🐕" },
  { id: "pet-penguin", kind: "pet", value: "penguin", name: "펭귄", price: 110, emoji: "🐧" },
  { id: "pet-dragon", kind: "pet", value: "dragon", name: "아기 용", price: 250, emoji: "🐉", desc: "옆에서 날아다녀요" },
  // ride paint (plane, helicopter, balloon, train engine, car)
  { id: "ride-red", kind: "ride", value: "#ef4444", name: "빨강 탈것", price: 40, emoji: "🔴" },
  { id: "ride-green", kind: "ride", value: "#22c55e", name: "초록 탈것", price: 40, emoji: "🟢" },
  { id: "ride-purple", kind: "ride", value: "#a855f7", name: "보라 탈것", price: 40, emoji: "🟣" },
  { id: "ride-black", kind: "ride", value: "#1f2937", name: "검정 탈것", price: 60, emoji: "⚫" },
  { id: "ride-gold", kind: "ride", value: "#eab308", name: "황금 탈것", price: 150, emoji: "✨" },
  // emotes
  { id: "emote-dance", kind: "emote", emote: "dance", name: "춤추기", price: 40, emoji: "💃" },
  { id: "emote-heart", kind: "emote", emote: "heart", name: "하트 날리기", price: 40, emoji: "💖" },
  { id: "emote-bow", kind: "emote", emote: "bow", name: "꾸벅 인사", price: 30, emoji: "🙇" },
  { id: "emote-sit", kind: "emote", emote: "sit", name: "앉기", price: 30, emoji: "🪑" },
  { id: "emote-cheer", kind: "emote", emote: "cheer", name: "응원하기", price: 50, emoji: "📣" },
  // room / desk items (나만의 공부방 소품)
  { id: "room-plant", kind: "room", value: "plant", name: "몬스테라 화분", price: 25, emoji: "🪴", desc: "책상 옆 싱그러운 초록이" },
  { id: "room-lamp", kind: "room", value: "lamp", name: "따뜻한 스탠드", price: 35, emoji: "💡", desc: "밤공부에 어울리는 무드 조명" },
  { id: "room-globe", kind: "room", value: "globe", name: "미니 지구본", price: 45, emoji: "🌍", desc: "세계 명소 여행의 꿈" },
  { id: "room-mug", kind: "room", value: "mug", name: "코코아 머그컵", price: 20, emoji: "☕", desc: "김이 모락모락 나는 컵" },
  { id: "room-books", kind: "room", value: "books", name: "전공서적 더미", price: 30, emoji: "📚", desc: "열공 분위기 UP" },
  { id: "room-cactus", kind: "room", value: "cactus", name: "미니 선인장", price: 25, emoji: "🌵", desc: "물 안 줘도 잘 자라요" },
  { id: "room-catfig", kind: "room", value: "catfig", name: "고양이 피규어", price: 55, emoji: "🐱", desc: "모니터 옆 행운의 고양이" },
  { id: "room-keyboard", kind: "room", value: "keyboard", name: "RGB 키보드", price: 70, emoji: "⌨️", desc: "코딩이 즐거워지는 무지개 빛" },
  { id: "room-starlight", kind: "room", value: "starlight", name: "별자리 무드등", price: 90, emoji: "✨", desc: "공부방 천장에 은하수" },
  { id: "room-trophy", kind: "room", value: "trophy", name: "황금 트로피", price: 140, emoji: "🏆", desc: "최고의 학생에게 어울리는 장식" },
];

export const EMOTE_ICONS: Record<EmoteId, string> = {
  wave: "👋",
  jump: "🦘",
  spin: "🌀",
  clap: "👏",
  dance: "💃",
  heart: "💖",
  sit: "🪑",
  cheer: "📣",
  bow: "🙇",
};
export const FREE_EMOTES: EmoteId[] = ["wave", "jump", "spin", "clap"];

export const FREE_COLORS = ["#60a5fa", "#f87171", "#fb923c", "#4ade80"];

export const REWARDS = {
  lessonComplete: 20,
  courseComplete: 100,
};

/** Emotes this student can use, in button order (number keys 1..9 follow it). */
export function myEmotes(owned: string[]): EmoteId[] {
  const bought = SHOP_ITEMS.filter((i) => i.kind === "emote" && owned.includes(i.id)).map((i) => (i as { emote: EmoteId }).emote);
  return [...FREE_EMOTES, ...bought];
}
