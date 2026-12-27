import { shuffle } from "./cookRecipes";

/**
 * Kitchen sense: where food is kept, and staying safe. No React and no stores, so `npm test` can check it.
 * Safety advice follows the Korean food ministry (soap 30 seconds, fridge 5°C, freezer -18°C, 75°C for a minute),
 * the Korean disease agency (burns: 20 minutes under cool running water) and the fire service (never water on burning oil).
 */
export type Shelf = "room" | "fridge" | "freezer";
export const SHELVES: { id: Shelf; emoji: string; ko: string; en: string; line: string }[] = [
  { id: "room", emoji: "🧺", ko: "실온", en: "pantry", line: "서늘하고 그늘진 곳" },
  { id: "fridge", emoji: "🧊", ko: "냉장", en: "fridge", line: "5℃ 이하" },
  { id: "freezer", emoji: "❄️", ko: "냉동", en: "freezer", line: "영하 18℃ 이하" },
];

type Item = { emoji: string; ko: string; en: string; shelf: Shelf; why: string };
const item = (shelf: Shelf, emoji: string, ko: string, en: string, why: string): Item => ({ shelf, emoji, ko, en, why });
export const ITEMS: Item[] = [
  item("fridge", "🥛", "우유", "milk", "우유는 세균이 자라기 쉬워서 늘 차갑게 둬요."),
  item("fridge", "🥚", "달걀", "eggs", "온도가 자주 바뀌는 문 쪽보다 안쪽에 두면 더 좋아요."),
  item("fridge", "🥬", "양상추", "lettuce", "차갑고 촉촉해야 시들지 않아요."),
  item("fridge", "🍓", "딸기", "strawberries", "쉽게 무르니 냉장고에 두고, 씻는 것은 먹기 바로 전에 해요."),
  item("fridge", "🥩", "오늘 구울 소고기", "beef for today", "날고기는 냉장고 맨 아래 칸에 둬요. 즙이 다른 음식에 떨어지지 않아요."),
  item("fridge", "🍉", "자른 수박", "cut watermelon", "과일은 자른 다음부터 냉장고에 넣어요."),
  item("fridge", "🥣", "먹고 남은 국", "leftover soup", "작은 통에 나눠 식혀서 2시간 안에 넣어요."),
  item("fridge", "🧀", "치즈", "cheese", "잘 싸서 냉장고에 두면 마르지 않아요."),
  item("fridge", "🫙", "뚜껑을 연 마요네즈", "open mayonnaise", "뚜껑을 연 다음에는 냉장고에 둬요."),
  item("fridge", "🌶️", "김치", "kimchi", "차갑게 두면 천천히 익어요."),
  item("room", "🥔", "감자", "potatoes", "냉장고보다 어둡고 서늘한 곳이 좋아요. 싹이 나거나 초록색으로 변한 감자는 독이 있어 먹지 않아요."),
  item("room", "🧅", "껍질 있는 양파", "whole onions", "바람이 통하는 곳에 두고, 감자와는 떨어뜨려 놓아요."),
  item("room", "🍌", "바나나", "bananas", "냉장고에 넣으면 껍질이 빨리 까매져요. 걸어 두면 좋아요."),
  item("room", "🍯", "꿀", "honey", "차가우면 하얗게 굳어요. 꿀은 돌이 안 된 아기에게는 주지 않아요."),
  item("room", "🍝", "마른 스파게티 면", "dry spaghetti", "바싹 마른 음식은 습기만 막아 주면 돼요."),
  item("room", "🥫", "따지 않은 참치 캔", "an unopened can of tuna", "꼭 닫힌 캔은 실온에 둬도 돼요. 딴 다음에는 다른 그릇에 옮겨 냉장고로!"),
  item("room", "🍠", "고구마", "sweet potatoes", "추위에 약해서 냉장고에 넣으면 쉽게 상해요."),
  item("room", "🧂", "소금", "salt", "소금에서는 세균이 자라기 어려워요. 습기만 막아요."),
  item("freezer", "🍨", "아이스크림", "ice cream", "녹았다가 다시 언 아이스크림은 먹지 않는 게 좋아요."),
  item("freezer", "🥟", "냉동 만두", "frozen dumplings", "녹지 않게 사 온 다음 바로 넣어요."),
  item("freezer", "🧊", "얼음", "ice", "0℃보다 따뜻하면 녹아요."),
  item("freezer", "🥩", "다음 달에 먹을 소고기", "beef for next month", "한 번 먹을 만큼씩 나눠 얼려요."),
  item("freezer", "🍟", "냉동 감자튀김", "frozen fries", "얼린 채로 바로 조리해요."),
  item("freezer", "🫐", "냉동 블루베리", "frozen blueberries", "얼린 과일은 스무디로 갈아 먹기 좋아요."),
];

export type SafetyQ = { emoji: string; q: string; options: string[]; right: number; why: string; en: string };
export const SAFETY: SafetyQ[] = [
  { emoji: "🔥", q: "프라이팬의 기름에 불이 붙었어요. 어떻게 할까요?", options: ["뚜껑으로 덮고 불을 꺼요", "물을 뿌려요", "팬을 들고 밖으로 나가요"], right: 0, why: "물을 뿌리면 불붙은 기름이 사방으로 튀어요. 뚜껑을 덮어 공기를 막고 119에 신고해요. 불이 커지면 바로 대피해요.", en: "Never pour water on burning oil." },
  { emoji: "🖐️", q: "뜨거운 냄비에 손을 데었어요. 가장 먼저 할 일은?", options: ["흐르는 시원한 물에 20분쯤 식혀요", "얼음을 바로 대요", "된장을 발라요"], right: 0, why: "흐르는 시원한 물이 열을 식혀 줘요. 물집은 터뜨리지 않고, 넓거나 깊게 데었으면 병원에 가요.", en: "Cool the burn under running water." },
  { emoji: "🧼", q: "요리하기 전에 손은 얼마나 씻을까요?", options: ["비누로 30초 이상", "물로 5초", "물티슈로 한 번"], right: 0, why: "생고기나 달걀을 만진 뒤에도 다시 씻어요.", en: "Wash your hands with soap." },
  { emoji: "🔪", q: "친구에게 칼을 건넬 때 가장 안전한 방법은?", options: ["도마 위에 내려놓고 집게 해요", "칼날을 앞으로 해서 줘요", "가볍게 던져 줘요"], right: 0, why: "손에서 손으로 주지 않으면 다칠 일이 줄어요.", en: "Put the knife down first." },
  { emoji: "🍳", q: "요리 중에 프라이팬 손잡이는 어느 쪽으로 둘까요?", options: ["조리대 안쪽이나 옆쪽", "내 몸 쪽으로 튀어나오게", "다른 불 위"], right: 0, why: "손잡이가 튀어나와 있으면 지나가다 부딪혀 쏟을 수 있어요.", en: "Turn the handle in." },
  { emoji: "🍗", q: "꽁꽁 언 닭고기를 안전하게 녹이려면?", options: ["전날 냉장고로 옮겨 둬요", "식탁 위에 하루 둬요", "햇볕에 둬요"], right: 0, why: "실온에서는 겉이 먼저 녹아 세균이 빠르게 늘어요. 냉장고 안에서 천천히 녹여요.", en: "Thaw meat in the fridge." },
  { emoji: "🥚", q: "전자레인지에 넣으면 안 되는 것은?", options: ["껍데기가 있는 달걀", "밥", "도자기 그릇에 담은 국"], right: 0, why: "달걀 속에 김이 차서 터져요. 금속 그릇과 은박지도 넣지 않아요.", en: "Don't put a whole egg in the microwave." },
  { emoji: "🍲", q: "먹고 남은 음식은 언제 냉장고에 넣을까요?", options: ["2시간 안에", "다음 날 아침에", "냄새가 날 때"], right: 0, why: "실온에 오래 두면 세균이 늘어요. 아주 더운 날에는 1시간 안에 넣어요.", en: "Put leftovers in the fridge within two hours." },
  { emoji: "🥩", q: "고기가 속까지 익었는지 가장 정확하게 아는 방법은?", options: ["가운데 온도를 재요. 75℃에서 1분 이상", "겉이 갈색이면 돼요", "냄새를 맡아요"], right: 0, why: "겉은 익어도 속은 날것일 수 있어요. 온도계가 없으면 가장 두꺼운 곳을 잘라 확인해요.", en: "Cook meat all the way through." },
  { emoji: "🧤", q: "뜨거운 냄비 뚜껑은 어떻게 열까요?", options: ["몸에서 먼 쪽부터 천천히", "얼굴 앞으로 확", "젖은 행주로 잡고"], right: 0, why: "뜨거운 김이 몸 쪽으로 오지 않게 열어요. 젖은 행주는 열을 빨리 전해서 위험해요.", en: "Watch out for the steam!" },
  { emoji: "🥕", q: "썰 때 재료를 잡는 손은 어떤 모양일까요?", options: ["손가락 끝을 안으로 구부려요", "손가락을 쭉 펴요", "재료 끝만 살짝 잡아요"], right: 0, why: "고양이 발처럼 구부리면 손끝이 칼날에서 멀어져요.", en: "Curl your fingers like a cat's paw." },
  { emoji: "🚪", q: "불을 켜 두고 다른 방에 잠깐 가도 될까요?", options: ["안 돼요. 불을 끄고 가요", "5분은 괜찮아요", "약한 불이면 괜찮아요"], right: 0, why: "부엌 불은 자리를 비운 사이에 많이 나요. 잠깐이라도 끄고 가요.", en: "Never leave the stove on." },
];

export type SenseId = "shelf" | "safety";
export const ROUND = { shelf: 9, safety: 6 } as const;
/** Three of each shelf, so no round is all fridge. */
export const newShelfRound = (rnd: () => number = Math.random) =>
  shuffle(SHELVES.flatMap((s) => shuffle(ITEMS.filter((i) => i.shelf === s.id), rnd).slice(0, ROUND.shelf / SHELVES.length)), rnd);
export const newSafetyRound = (rnd: () => number = Math.random) => shuffle(SAFETY, rnd).slice(0, ROUND.safety);
