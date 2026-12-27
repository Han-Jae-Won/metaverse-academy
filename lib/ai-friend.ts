/** Shared by the AI English friend panel and its API route. No secrets or SDK code here. */

export const FRIEND_NAME = "Emma";
/** Longest message a student can send. */
export const MAX_INPUT = 200;
/** How many past lines travel with each request (keeps every call small and cheap). */
export const MAX_HISTORY = 12;
/** Turns per browser per day. The server has its own limits as well. */
export const DAILY_TURNS = 30;

export const LEVELS = [
  { id: "easy", label: "🌱 쉬워요", guide: "Use very short sentences (at most 8 words each) and only beginner words." },
  { id: "normal", label: "🌿 보통이에요", guide: "Use one or two everyday sentences with common words." },
  { id: "hard", label: "🌳 도전할래요", guide: "Speak naturally in two or three sentences and use a useful idiom now and then." },
] as const;
export type LevelId = (typeof LEVELS)[number]["id"];

/** `opener` is written here, not by the AI, so opening the window costs nothing. */
export const SCENARIOS = [
  { id: "free", emoji: "💬", title: "자유롭게 수다", role: "a friendly classmate chatting about hobbies, food, animals, school and everyday life", opener: "Hi! I'm Emma. What did you do today?", openerKo: "안녕! 난 엠마야. 오늘 뭐 했어?" },
  { id: "cafe", emoji: "☕", title: "카페에서 주문하기", role: "a cheerful cafe clerk taking the student's order (drink, size, for here or to go, payment)", opener: "Hello! Welcome to our cafe. What can I get for you?", openerKo: "안녕하세요! 저희 카페에 오신 걸 환영해요. 무엇을 드릴까요?" },
  { id: "directions", emoji: "🗺️", title: "길 물어보기", role: "a kind local person helping the student, who is a tourist, find a place in an imaginary town", opener: "Hi there! You look lost. Where do you want to go?", openerKo: "안녕하세요! 길을 잃으신 것 같네요. 어디에 가고 싶으세요?" },
  { id: "shopping", emoji: "🛍️", title: "옷 가게에서 쇼핑", role: "a helpful clothes shop assistant (colour, size, trying on, price)", opener: "Hi! Are you looking for anything special today?", openerKo: "안녕하세요! 오늘 특별히 찾으시는 게 있나요?" },
  { id: "airport", emoji: "✈️", title: "공항에서", role: "a friendly airport check-in worker (destination, bags, window or aisle seat). Never ask for real passport numbers or a full name", opener: "Good morning! Where are you flying today?", openerKo: "좋은 아침이에요! 오늘 어디로 가세요?" },
] as const;
export type Scenario = (typeof SCENARIOS)[number];
export type ScenarioId = Scenario["id"];

export type FriendLine = { from: "me" | "friend"; text: string };

export type FriendReply = {
  reply: string;
  /** Korean meaning of `reply`. */
  ko: string;
  /** The student's sentence written correctly, or "" when it was already fine. */
  fixed: string;
  /** One short Korean tip about the correction, or "". */
  tip: string;
  /** Things the student could say next. */
  ideas: string[];
};

export type FriendResponse =
  | { kind: "reply"; reply: FriendReply }
  /** Blocked before or after the AI: nothing is added to the conversation. */
  | { kind: "notice"; message: string }
  /** The student may be in distress: show people who can help. */
  | { kind: "care" }
  | { kind: "error"; message: string };

const PERSONAL = [
  /[\w.+-]+@[\w-]+\.[\w.]+/, // e-mail
  /(?:\d[\s().-]?){8,}/, // phone, card and ID numbers
  /https?:\/\/|www\.|\b[\w-]+\.(?:com|net|org|kr|io)\b/i, // links
];

export function hasPersonalInfo(text: string) {
  return PERSONAL.some((re) => re.test(text));
}

const DISTRESS =
  /죽고\s*싶|자살|자해|죽어\s*버리|사라지고\s*싶|살기\s*싫|\bsuicid|\bkill(?:ing)?\s+my\s*self\b|\bhurt(?:ing)?\s+my\s*self\b|\bcut(?:ting)?\s+my\s*self\b|\bwant\s+to\s+die\b|\bwanna\s+die\b|\bend\s+my\s+life\b/i;

export function soundsDistressed(text: string) {
  return DISTRESS.test(text);
}
