import type { CourseId } from "./courses/types";

/**
 * Field missions: use what a lesson taught at a real landmark.
 * English missions are conversations (pick a reply, or build a sentence from word tiles);
 * Python missions run the student's code against several inputs.
 * Add a mission here, keyed by landmark id, and it shows up in the landmark and travel windows.
 */
export const FIELD_REWARD = 30;

export type ChooseStep = {
  kind: "choose";
  /** What the other person says. */
  says: { en: string; ko: string };
  goal: string;
  /** `why` tells the student what a wrong reply would have meant. The first option is the right one. */
  options: { text: string; why?: string }[];
};
export type BuildStep = {
  kind: "build";
  says: { en: string; ko: string };
  goal: string;
  /** Word tiles in the right order. */
  answer: string[];
  /** Other orders that are just as good. */
  also?: string[][];
  /** Tiles that don't belong. */
  extra: string[];
  hint: string;
};
export type CodeStep = {
  kind: "code";
  title: string;
  story: string;
  starter: string;
  /** Each case puts these variables in place before the student's code runs. */
  cases: { vars: Record<string, string | number | (string | number)[] | Record<string, string | number>>; expect: string }[];
  hint: string;
  success: string;
};
export type Step = ChooseStep | BuildStep | CodeStep;

export type FieldMission = {
  kind: "english" | "python";
  title: string;
  emoji: string;
  intro: string;
  host?: { name: string; emoji: string };
  /** The lesson this mission puts to use. */
  lesson: { courseId: CourseId; id: string };
  steps: Step[];
  ending: string;
};

export const FIELD_MISSIONS: Record<string, FieldMission> = {
  eiffel: {
    kind: "english",
    title: "파리 카페에서 주문하기",
    emoji: "☕",
    intro: "에펠탑이 보이는 카페에 친구와 함께 왔어요. 점원 카미유와 영어로 이야기해 자리를 잡고 주문해 보세요.",
    host: { name: "카미유", emoji: "🧑‍🍳" },
    lesson: { courseId: "english-talk", id: "et-1" },
    steps: [
      {
        kind: "choose",
        says: { en: "Hello! How many people?", ko: "안녕하세요! 몇 분이세요?" },
        goal: "두 명 자리를 부탁하세요.",
        options: [
          { text: "Table for two, please." },
          { text: "Two tickets, please.", why: "'표 두 장 주세요'라는 말이에요. 카페에서는 자리(table)를 부탁해요." },
          { text: "I'm two.", why: "'저는 두 살이에요'처럼 들려요. 점원이 깜짝 놀랐어요!" },
        ],
      },
      {
        kind: "build",
        says: { en: "What would you like?", ko: "무엇을 드릴까요?" },
        goal: "'크루아상 하나와 커피 한 잔 주세요'라고 정중하게 주문하세요.",
        answer: ["I'd like", "a croissant", "and", "a coffee", "please"],
        also: [["I'd like", "a coffee", "and", "a croissant", "please"]],
        extra: ["I'm", "give"],
        hint: "I'd like ~ 로 시작하고, 맨 끝에 please를 붙이면 정중해요.",
      },
      {
        kind: "choose",
        says: { en: "The croissant has peanuts in it. Is that okay?", ko: "크루아상에 땅콩이 들어 있어요. 괜찮으세요?" },
        goal: "땅콩 알레르기가 있다고 알려 주세요.",
        options: [
          { text: "I'm allergic to peanuts." },
          { text: "I'd like more peanuts.", why: "'땅콩을 더 주세요'라는 말이에요. 큰일 날 뻔했어요!" },
          { text: "Is it spicy?", why: "'매워요?'라고 물었어요. 알레르기는 allergic으로 말해요." },
        ],
      },
      {
        kind: "build",
        says: { en: "No problem! I'll bring you a plain one. ... How was everything?", ko: "괜찮아요! 땅콩 없는 걸로 드릴게요. ... 맛있게 드셨어요?" },
        goal: "계산서를 달라고 부탁하세요.",
        answer: ["Can I", "have", "the check", "please"],
        extra: ["the menu", "to go"],
        hint: "Can I have ~, please? 는 무언가를 달라고 할 때 써요. 계산서는 check예요.",
      },
    ],
    ending: "카미유: It was nice to meet you! 파리에서 혼자서도 주문할 수 있어요.",
  },
  bigben: {
    kind: "english",
    title: "런던에서 길 찾기",
    emoji: "🧭",
    intro: "빅벤 앞에서 길을 잃었어요. 지나가던 올리버에게 물어보고 찻집을 찾아가세요.",
    host: { name: "올리버", emoji: "💂" },
    lesson: { courseId: "english-talk", id: "et-3" },
    steps: [
      {
        kind: "choose",
        says: { en: "Hi there! Do you need any help?", ko: "안녕하세요! 도와드릴까요?" },
        goal: "찻집에 어떻게 가는지 물어보세요.",
        options: [
          { text: "Yes, please. How can I get to the tea shop?" },
          { text: "Yes, please. How much is the tea shop?", why: "찻집이 얼마냐고 물었어요. 가게를 통째로 사려는 줄 알았대요!" },
          { text: "Yes, please. How old is the tea shop?", why: "찻집이 얼마나 오래됐는지 물었어요. 길은 How can I get to ~? 로 물어요." },
        ],
      },
      {
        kind: "choose",
        says: { en: "Go straight two blocks and turn right. It's next to the post office.", ko: "" },
        goal: "올리버의 안내를 듣고 맞는 길을 고르세요.",
        options: [
          { text: "두 블록 직진 → 오른쪽 → 우체국 옆" },
          { text: "두 블록 직진 → 왼쪽 → 우체국 옆", why: "turn right는 오른쪽으로 돌라는 말이에요." },
          { text: "두 블록 직진 → 오른쪽 → 우체국 맞은편", why: "next to는 '옆'이에요. '맞은편'은 across from이에요." },
        ],
      },
      {
        kind: "build",
        says: { en: "It's not far from here.", ko: "여기서 멀지 않아요." },
        goal: "얼마나 걸리는지 물어보세요.",
        answer: ["How long", "does", "it", "take"],
        extra: ["How much", "is"],
        hint: "시간이 얼마나 걸리는지는 How long으로 시작해요.",
      },
      {
        kind: "choose",
        says: { en: "About ten minutes on foot. Or you can take the bus.", ko: "걸어서 10분쯤이요. 버스를 타도 돼요." },
        goal: "버스에서 어디서 내려야 하는지 물어보세요.",
        options: [
          { text: "Where should I get off?" },
          { text: "Where should I get on?", why: "get on은 '타다'예요. '내리다'는 get off예요." },
          { text: "Where should I turn right?", why: "'어디서 오른쪽으로 돌아요?'라는 말이에요." },
        ],
      },
    ],
    ending: "올리버: At the next stop. Enjoy your tea! 찻집에 무사히 도착했어요.",
  },
  liberty: {
    kind: "english",
    title: "뉴욕 기념품 가게에서 쇼핑하기",
    emoji: "🛍️",
    intro: "자유의 여신상 옆 기념품 가게에 들어왔어요. 점원 미아에게 말해 마음에 드는 티셔츠를 사 보세요.",
    host: { name: "미아", emoji: "🧑‍💼" },
    lesson: { courseId: "english-talk", id: "et-2" },
    steps: [
      {
        kind: "choose",
        says: { en: "Hi! Can I help you?", ko: "안녕하세요! 도와드릴까요?" },
        goal: "티셔츠를 찾고 있다고 말하세요.",
        options: [
          { text: "I'm looking for a T-shirt." },
          { text: "I'm just looking, thanks.", why: "'그냥 둘러보는 중이에요'라는 말이라 미아가 다른 손님에게 갔어요." },
          { text: "I look like a T-shirt.", why: "'저는 티셔츠처럼 생겼어요'라는 말이에요. 미아가 웃음을 참고 있어요!" },
        ],
      },
      {
        kind: "build",
        says: { en: "How about this red one?", ko: "이 빨간색은 어때요?" },
        goal: "파란색도 있는지 물어보세요.",
        answer: ["Do you", "have", "this", "in", "blue"],
        extra: ["on", "are"],
        hint: "'이 색으로 있나요?'는 Do you have this in + 색? 이에요.",
      },
      {
        kind: "choose",
        says: { en: "Sure! Here you are.", ko: "그럼요! 여기 있어요." },
        goal: "입어 봐도 되는지 물어보세요.",
        options: [
          { text: "Can I try this on?" },
          { text: "Can I get a refund?", why: "아직 사지도 않았는데 환불해 달라고 했어요!" },
          { text: "Is this on sale?", why: "'할인 중이에요?'라는 말이에요. 입어 보는 건 try on이에요." },
        ],
      },
      {
        kind: "build",
        says: { en: "It looks great on you! It's twenty dollars.", ko: "정말 잘 어울려요! 20달러예요." },
        goal: "이걸로 사겠다고 하고, 카드로 낼 수 있는지 물어보세요.",
        answer: ["I'll take it.", "Can I", "pay", "by", "card"],
        extra: ["try", "on"],
        hint: "먼저 I'll take it. 으로 사겠다고 한 뒤, pay by card로 물어요.",
      },
    ],
    ending: "미아: Of course! Have a great day! 뉴욕에서 산 파란 티셔츠가 생겼어요.",
  },
  pyramid: {
    kind: "python",
    title: "피라미드 돌문 열기",
    emoji: "🚪",
    intro: "피라미드 안에 돌문 세 개가 있어요. 문마다 조건문 코드를 완성해야 열려요. 코드는 여러 값으로 시험해요.",
    lesson: { courseId: "python", id: "py-3" },
    steps: [
      {
        kind: "code",
        title: "첫 번째 문: 무게를 재는 문",
        story: "발판에 올린 돌의 무게가 weight에 들어 있어요. 무게가 50 이상이면 \"열림\", 아니면 \"닫힘\"을 출력하세요.",
        starter: 'if weight ___ 50:\n    print("열림")\nelse:\n    print("닫힘")',
        cases: [
          { vars: { weight: 70 }, expect: "열림" },
          { vars: { weight: 50 }, expect: "열림" },
          { vars: { weight: 20 }, expect: "닫힘" },
        ],
        hint: "'이상'은 같은 값도 포함해요. > 뒤에 기호를 하나 더 붙여 보세요.",
        success: "쿠르릉! 첫 번째 문이 열렸어요.",
      },
      {
        kind: "code",
        title: "두 번째 문: 갈림길",
        story: "벽에 새겨진 숫자가 number에 들어 있어요. 짝수면 \"왼쪽\", 홀수면 \"오른쪽\"을 출력하세요.",
        starter: 'if number % 2 == ___:\n    print("왼쪽")\n___:\n    print("오른쪽")',
        cases: [
          { vars: { number: 8 }, expect: "왼쪽" },
          { vars: { number: 13 }, expect: "오른쪽" },
          { vars: { number: 100 }, expect: "왼쪽" },
        ],
        hint: "짝수는 2로 나눈 나머지가 0이에요. 두 번째 빈칸에는 '그 밖의 경우'를 뜻하는 말이 들어가요.",
        success: "길을 잘 골랐어요! 두 번째 문이 열렸어요.",
      },
      {
        kind: "code",
        title: "마지막 문: 파라오의 보물방",
        story: "열쇠 색은 key, 가진 보석 수는 gems에 들어 있어요. 열쇠가 \"황금\"이고 보석이 3개 이상이면 \"보물방\", 아니면 \"함정\"을 출력하세요.",
        starter: "# 이번에는 직접 써 보세요\n",
        cases: [
          { vars: { key: "황금", gems: 5 }, expect: "보물방" },
          { vars: { key: "황금", gems: 3 }, expect: "보물방" },
          { vars: { key: "황금", gems: 1 }, expect: "함정" },
          { vars: { key: "나무", gems: 7 }, expect: "함정" },
        ],
        hint: '두 조건이 모두 참이어야 하니 and로 이어요. 글자를 비교할 때는 key == "황금" 처럼 따옴표를 써요.',
        success: "번쩍! 보물방이 열렸어요.",
      },
    ],
    ending: "조건문으로 돌문 세 개를 모두 열었어요. 파라오도 놀랄 실력이에요!",
  },
  greatwall: {
    kind: "python",
    title: "만리장성 봉화 켜기",
    emoji: "🔥",
    intro: "멀리서 적이 다가와요! 반복문으로 봉화를 차례로 켜서 소식을 전하세요. 코드는 여러 값으로 시험해요.",
    lesson: { courseId: "python", id: "py-4" },
    steps: [
      {
        kind: "code",
        title: "첫 번째 신호: 망루 이름 부르기",
        story: "망루 이름들이 towers 리스트에 들어 있어요. 망루 이름을 한 줄에 하나씩 출력하세요.",
        starter: "for t in ___:\n    print(t)",
        cases: [
          { vars: { towers: ["동쪽", "가운데", "서쪽"] }, expect: "동쪽\n가운데\n서쪽" },
          { vars: { towers: ["산꼭대기", "골짜기"] }, expect: "산꼭대기\n골짜기" },
        ],
        hint: "for 변수 in 리스트: 로 쓰면 값을 하나씩 꺼내요.",
        success: "망루마다 병사들이 대답했어요!",
      },
      {
        kind: "code",
        title: "두 번째 신호: 번호대로 불 켜기",
        story: "봉화 수가 count에 들어 있어요. 1번부터 count번까지 번호를 한 줄에 하나씩 출력하세요.",
        starter: "for i in range(1, ___):\n    print(i)",
        cases: [
          { vars: { count: 3 }, expect: "1\n2\n3" },
          { vars: { count: 5 }, expect: "1\n2\n3\n4\n5" },
        ],
        hint: "range의 끝 숫자는 포함되지 않아요. count까지 나오게 하려면 하나 더 커야 해요.",
        success: "봉화가 차례로 타올랐어요!",
      },
      {
        kind: "code",
        title: "마지막 신호: 장작 세기",
        story: "봉화마다 쓴 장작 수가 logs 리스트에 들어 있어요. 모두 더한 값을 출력하세요.",
        starter: "total = 0\n# 여기에 for 문을 작성하세요\n\nprint(total)",
        cases: [
          { vars: { logs: [3, 5, 2] }, expect: "10" },
          { vars: { logs: [10, 20, 30, 40] }, expect: "100" },
        ],
        hint: "for n in logs: 로 하나씩 꺼내고, 들여쓴 줄에서 total += n 으로 더해요.",
        success: "장작을 다 셌어요. 밤새 불을 지킬 수 있어요!",
      },
    ],
    ending: "반복문 덕분에 소식이 성벽 끝까지 전해졌어요!",
  },
};
