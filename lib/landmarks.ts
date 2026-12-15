export type Landmark = {
  id: string;
  name: string;
  city: string;
  flag: string;
  emoji: string;
  pos: [number, number]; // x, z
  facts: string[];
  phrases: { en: string; ko: string }[];
};

/** Famous places at the edge of every campus. Visiting each stamps your travel passport. */
export const LANDMARKS: Landmark[] = [
  {
    id: "eiffel",
    name: "에펠탑",
    city: "프랑스 파리",
    flag: "🇫🇷",
    emoji: "🗼",
    pos: [-33, -22],
    facts: ["1889년 파리 만국박람회 때 세워진 철탑이에요.", "높이는 약 330m, 계단은 1,600개가 넘어요."],
    phrases: [
      { en: "Excuse me, how do I get to the Eiffel Tower?", ko: "실례합니다, 에펠탑에 어떻게 가나요?" },
      { en: "Two tickets to the top, please.", ko: "꼭대기까지 표 두 장 주세요." },
      { en: "What a beautiful view!", ko: "경치가 정말 아름다워요!" },
    ],
  },
  {
    id: "liberty",
    name: "자유의 여신상",
    city: "미국 뉴욕",
    flag: "🇺🇸",
    emoji: "🗽",
    pos: [33, -22],
    facts: ["프랑스가 미국 독립 100주년을 기념해 선물했어요.", "오른손에는 횃불, 왼손에는 독립선언서를 들고 있어요."],
    phrases: [
      { en: "Could you take a picture of us?", ko: "저희 사진 좀 찍어 주시겠어요?" },
      { en: "What time does the ferry leave?", ko: "배는 몇 시에 떠나요?" },
      { en: "Is there a gift shop here?", ko: "여기 기념품 가게가 있나요?" },
    ],
  },
  {
    id: "namsan",
    name: "남산서울타워",
    city: "대한민국 서울",
    flag: "🇰🇷",
    emoji: "🗼",
    pos: [-13, -37],
    facts: ["서울 한가운데 남산 위에 서 있는 전망 타워예요.", "사랑의 자물쇠를 걸어 두는 곳으로 유명해요."],
    phrases: [
      { en: "Where can I buy a ticket?", ko: "표는 어디서 사나요?" },
      { en: "How long does the cable car take?", ko: "케이블카는 얼마나 걸려요?" },
      { en: "Can I see the whole city from here?", ko: "여기서 도시 전체가 보이나요?" },
    ],
  },
  {
    id: "pyramid",
    name: "기자 피라미드",
    city: "이집트 기자",
    flag: "🇪🇬",
    emoji: "🔺",
    pos: [13, -37],
    facts: ["4,500년도 더 전에 지어진 왕의 무덤이에요.", "가장 큰 쿠푸왕 피라미드는 돌 230만 개로 쌓았어요."],
    phrases: [
      { en: "How much is the entrance fee?", ko: "입장료가 얼마예요?" },
      { en: "Can I ride a camel here?", ko: "여기서 낙타를 탈 수 있나요?" },
      { en: "It's so hot today!", ko: "오늘 정말 덥네요!" },
    ],
  },
];

export const LANDMARK_REWARD = 15;
export const LANDMARK_RADIUS = 5.5; // collision radius of the monument itself

/** Where you stand to look at a landmark: just south of it, so the follow camera sees it ahead. */
export function viewPoint(l: Landmark): [number, number] {
  return [l.pos[0], l.pos[1] + LANDMARK_RADIUS + 4];
}
