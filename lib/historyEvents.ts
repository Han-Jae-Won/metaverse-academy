import { shuffle } from "./cookRecipes";

/** Cards of the timeline game. `year` is negative before the common era; `about` marks years that are estimates or traditions. */
export type Deck = "korea" | "world";
export type HistoryEvent = { year: number; name: string; emoji: string; note: string; deck: Deck; about?: boolean };

const make =
  (deck: Deck) =>
  (year: number, emoji: string, name: string, note: string, about?: boolean): HistoryEvent => ({ year, emoji, name, note, deck, about });
const k = make("korea");
const w = make("world");

export const EVENTS: HistoryEvent[] = [
  k(-2333, "🐻", "고조선이 세워졌다고 전해지는 해", "단군왕검이 세웠다는 이야기가 옛 책에 실려 있어요. 이 해를 기념해 10월 3일이 개천절이에요.", true),
  k(-37, "🏹", "고구려 건국", "삼국사기에 활을 잘 쏘는 주몽이 세웠다고 적혀 있어요."),
  k(372, "🏫", "고구려의 학교 태학", "나라가 세운 학교예요. 같은 해에 불교도 들어왔어요."),
  k(414, "🗿", "광개토대왕릉비", "장수왕이 아버지의 업적을 새겨 세웠어요."),
  k(612, "🌊", "살수대첩", "을지문덕 장군이 살수(지금의 청천강으로 보아요)에서 수나라 군대를 크게 물리쳤어요."),
  k(676, "🤝", "신라의 삼국 통일", "신라가 당나라 군대를 몰아내고 통일을 마무리했어요."),
  k(698, "🐯", "발해 건국", "대조영이 고구려 사람들을 이끌고 세웠어요."),
  k(771, "🔔", "성덕대왕신종 완성", "아버지를 기리려고 시작한 종을 손자 때 완성했어요."),
  k(918, "👑", "고려 건국", "왕건이 세웠고, 936년에 후삼국을 하나로 모았어요."),
  k(1019, "⚔️", "귀주대첩", "강감찬 장군이 거란군을 크게 이겼어요."),
  k(1251, "🪵", "팔만대장경 완성", "8만 장이 넘는 나무판에 글자를 새겼어요. 지금은 해인사에 있어요."),
  k(1377, "🖨️", "금속 활자로 찍은 직지", "지금 남아 있는 금속 활자 책 가운데 가장 오래됐어요."),
  k(1392, "🏯", "조선 건국", "이성계가 세웠고, 곧 한양으로 도읍을 옮겼어요."),
  k(1443, "🔤", "훈민정음 창제", "세종대왕이 스물여덟 글자를 만들었어요. 3년 뒤 널리 알렸어요."),
  k(1592, "🐢", "임진왜란이 일어난 해", "이순신 장군과 의병, 백성들이 나라를 지켰어요."),
  k(1610, "🌿", "동의보감 완성", "허준이 쓴 의학책이에요. 세계기록유산이에요."),
  k(1796, "🧱", "수원 화성 완성", "정조 때 거중기 같은 기계를 써서 지었어요."),
  k(1897, "🎖️", "대한제국 선포", "고종이 황제가 되어 나라 이름을 바꿨어요."),
  k(1919, "✊", "3·1 운동", "전국에서 독립 만세를 외쳤어요. 4월에는 대한민국 임시정부가 세워졌어요."),
  k(1945, "☀️", "광복", "8월 15일, 빼앗겼던 나라를 되찾았어요."),
  k(1950, "🕊️", "6·25 전쟁이 일어난 해", "3년 동안 이어졌고 1953년에 멈췄어요. 평화의 소중함을 되새기는 날이에요."),
  k(1974, "🚇", "서울 지하철 1호선", "8월 15일에 서울역과 청량리 사이가 열렸어요."),
  k(1988, "🏅", "서울 올림픽", "160개쯤 되는 나라가 참가했어요. 마스코트는 호돌이예요."),
  k(2002, "⚽", "한일 월드컵", "우리나라가 4강에 올랐어요."),

  w(-2560, "🐫", "기자 대피라미드", "이집트 쿠푸왕의 무덤이에요. 정확한 해는 몰라서 어림한 때예요.", true),
  w(-776, "🏃", "기록에 남은 첫 고대 올림픽", "그리스 올림피아에서 열렸고, 달리기가 있었어요."),
  w(-221, "🐉", "진시황의 중국 통일", "글자와 돈, 저울의 단위를 하나로 맞췄어요."),
  w(80, "🏛️", "콜로세움 개장", "로마에서 100일 동안 잔치가 이어졌어요."),
  w(105, "📄", "채륜의 종이", "한나라의 채륜이 종이 만드는 법을 다듬었다고 전해요."),
  w(476, "🏺", "서로마 제국의 끝", "흔히 이때부터를 유럽의 중세라고 불러요."),
  w(1206, "🐎", "칭기즈칸의 몽골 제국", "초원의 부족들을 하나로 모았어요."),
  w(1347, "🐀", "유럽에 흑사병이 퍼진 해", "무서운 전염병으로 수많은 사람이 목숨을 잃었어요."),
  w(1455, "📖", "구텐베르크 성서", "유럽에서 금속 활자로 찍은 책이에요. 직지보다 78년 늦어요.", true),
  w(1492, "⛵", "콜럼버스가 아메리카에 닿은 해", "감자, 옥수수, 토마토가 세계로 퍼지는 시작이 되었어요. 그곳에 살던 사람들에게는 큰 아픔도 시작됐어요."),
  w(1522, "🌏", "첫 세계 일주", "마젤란의 배가 3년 만에 돌아왔어요. 마젤란은 도중에 세상을 떠났어요."),
  w(1609, "🔭", "갈릴레이가 망원경으로 하늘을 본 해", "이듬해에는 목성 둘레를 도는 달을 찾아냈어요."),
  w(1687, "🍎", "뉴턴의 만유인력", "'프린키피아'라는 책에 실렸어요."),
  w(1776, "🗽", "미국 독립 선언", "7월 4일은 지금도 미국의 독립 기념일이에요."),
  w(1789, "🥖", "프랑스 혁명", "사람은 자유롭고 평등하다고 선언했어요."),
  w(1876, "☎️", "벨의 전화 특허", "멀리 있는 사람과 목소리로 이야기하게 됐어요."),
  w(1889, "🗼", "에펠탑 완성", "파리 만국 박람회에 맞춰 세웠어요."),
  w(1903, "✈️", "라이트 형제의 비행", "첫 비행은 12초였어요."),
  w(1928, "🧫", "페니실린 발견", "플레밍이 푸른곰팡이에서 세균을 이기는 물질을 찾았어요."),
  w(1957, "🛰️", "첫 인공위성", "소련이 스푸트니크 1호를 쏘아 올렸어요."),
  w(1969, "🌕", "달에 처음 내린 사람", "아폴로 11호의 암스트롱이 첫발을 디뎠어요."),
  w(1989, "🧱", "베를린 장벽이 무너진 해", "이듬해 독일이 하나가 되었어요."),
];

export const yearOf = (e: HistoryEvent) => `${e.year < 0 ? "기원전 " : ""}${Math.abs(e.year)}년${e.about ? "쯤" : ""}`;

export type LineId = Deck | "mixed";
export const LINES: { id: LineId; emoji: string; name: string; line: string }[] = [
  { id: "korea", emoji: "🐯", name: "우리나라 연표", line: "고조선부터 월드컵까지" },
  { id: "world", emoji: "🌍", name: "세계 연표", line: "피라미드부터 베를린 장벽까지" },
  { id: "mixed", emoji: "🔀", name: "섞어서 연표", line: "우리나라와 세계의 일을 나란히 놓아 봐요" },
];

/** Cards to place each round, after the one that is there from the start. */
export const LINE_CARDS = 7;

/** A round: the first card starts the line, the others are placed in this order. */
export function newLine(id: LineId, rnd?: () => number): HistoryEvent[] {
  if (id !== "mixed") return shuffle(EVENTS.filter((e) => e.deck === id), rnd).slice(0, LINE_CARDS + 1);
  const half = (d: Deck) => shuffle(EVENTS.filter((e) => e.deck === d), rnd).slice(0, (LINE_CARDS + 1) / 2);
  return shuffle([...half("korea"), ...half("world")], rnd);
}

/** Where a card belongs on a line that is in order: 0 is before everything. */
export const placeIn = (line: HistoryEvent[], e: HistoryEvent) => line.filter((x) => x.year < e.year).length;

/** One slip in seven still earns three stars. */
export const lineStars = (right: number) => (right >= LINE_CARDS - 1 ? 3 : right >= LINE_CARDS - 3 ? 2 : 1);
