export type RoomTheme = {
  id: string;
  emoji: string;
  name: string;
  desc: string;
  /** Item values (`ROOM_ITEMS[].value`) or surface keys (`paper:<v>`, `floor:<v>`) that count toward this theme. */
  items: string[];
};

export const THEME_GOAL = 3;

export const ROOM_THEMES: RoomTheme[] = [
  {
    id: "cozy-study",
    emoji: "📚",
    name: "아늑한 공부방",
    desc: "책상과 책장으로 집중하기 좋은 방",
    items: ["desk", "bookshelf", "lamp", "books", "globe", "floorlamp", "clock"],
  },
  {
    id: "starry-space",
    emoji: "🚀",
    name: "별밤 우주방",
    desc: "망원경과 로켓으로 꿈꾸는 방",
    items: ["telescope", "rocket", "starlight", "neon", "painting", "paper:space", "floor:cloud"],
  },
  {
    id: "music-lounge",
    emoji: "🎵",
    name: "음악 아지트",
    desc: "친구와 연주하고 쉬는 방",
    items: ["piano", "guitar", "sofa", "beanbag", "rug-round", "rug-rainbow", "garland"],
  },
  {
    id: "arcade-camp",
    emoji: "🕹️",
    name: "놀이 캠핑방",
    desc: "텐트와 오락기가 있는 즐거운 방",
    items: ["tent", "arcade", "tv", "keyboard", "trophy", "rug-stripe", "floor:checker"],
  },
  {
    id: "pet-garden",
    emoji: "🌿",
    name: "초록 반려방",
    desc: "화분과 고양이, 어항이 있는 방",
    items: ["plant", "cactus", "cattower", "fishtank", "catfig", "paper:forest", "floor:grass"],
  },
  {
    id: "warm-home",
    emoji: "🧸",
    name: "포근한 휴식방",
    desc: "침대와 곰인형으로 편히 쉬는 방",
    items: ["bed", "teddy", "table", "mug", "wardrobe", "xmastree", "floor:carpet"],
  },
];

/** Count how many matching items are currently placed (or applied as wallpaper/floor). */
export function themeProgress(theme: RoomTheme, room: { items: string[]; paper: string; floor: string }) {
  const active = new Set([...room.items, `paper:${room.paper}`, `floor:${room.floor}`]);
  const matched = theme.items.filter((id) => active.has(id));
  return { count: matched.length, matched, done: matched.length >= THEME_GOAL };
}
