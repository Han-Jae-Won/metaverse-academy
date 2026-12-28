import type { HallId } from "../halls";

/** The hands-on yard: two activities for every hall. To add one, add a row here, its window in components/ui/extras/ExtraPanel.tsx and its content in lib/extras/. */
export type ExtraId =
  | "role" | "twins"
  | "bulbs" | "cipher"
  | "tracks" | "chain"
  | "sand" | "letgo"
  | "clock" | "safety"
  | "tricks" | "spread"
  | "desk" | "fact"
  | "plate" | "measure"
  | "nation" | "fixer"
  | "cleaner" | "sieve"
  | "fork" | "plot"
  | "sudoku" | "stroke"
  | "who" | "era"
  | "haggle" | "town"
  | "link" | "initials";

export type Extra = {
  /** Saved with the account, so never change it. */
  id: ExtraId;
  hall: HallId;
  emoji: string;
  name: string;
  line: string;
  /** How to play, shown on the first question. */
  how: string;
  /** For resting: no score and no stars. */
  calm?: boolean;
};

export const EXTRAS: Extra[] = [
  { id: "role", hall: "conversation", emoji: "🎭", name: "영어 역할극", line: "카페, 약국, 길 위에서 영어로 대답하기", how: "상대의 말을 듣고 어울리는 대답을 골라요." },
  { id: "twins", hall: "conversation", emoji: "👂", name: "소리 쌍둥이", line: "ship일까 sheep일까, 닮은 소리 가려듣기", how: "소리를 듣고 어느 낱말인지 골라요. 몇 번이든 다시 들을 수 있어요." },
  { id: "bulbs", hall: "coding", emoji: "💡", name: "논리 전구", line: "and, or, not 조건을 맞춰 불 켜기", how: "조건을 읽고 스위치를 맞춘 다음 확인을 눌러요." },
  { id: "cipher", hall: "coding", emoji: "🔐", name: "암호 공방", line: "글자를 밀어 쓴 암호와 이진수 풀기", how: "암호판을 돌리거나 전구를 켜서 숨은 글자를 찾아요." },
  { id: "tracks", hall: "zoo", emoji: "🔎", name: "동물 탐정", line: "영어 단서를 듣고 누구인지 맞히기", how: "단서를 적게 볼수록 점수가 높아요." },
  { id: "chain", hall: "zoo", emoji: "🌿", name: "먹이사슬 잇기", line: "풀에서 매까지 차례대로 잇기", how: "먹히는 쪽부터 먹는 쪽으로 차례대로 눌러요." },
  { id: "sand", hall: "meditation", emoji: "🪨", name: "모래 정원", line: "갈퀴로 모래에 천천히 결 그리기", how: "손가락이나 마우스로 모래를 천천히 쓸어 보세요.", calm: true },
  { id: "letgo", hall: "meditation", emoji: "🍃", name: "흘려보내기", line: "걱정을 적어 나뭇잎에 띄워 보내기", how: "떠나보내고 싶은 생각을 한 줄 적어요. 적은 글은 어디에도 남지 않아요.", calm: true },
  { id: "clock", hall: "info", emoji: "🕰️", name: "세계 시계", line: "지금 그 도시는 몇 시일까 계산하기", how: "서울 시각과 시차를 보고 답을 골라요." },
  { id: "safety", hall: "info", emoji: "🚨", name: "재난 안전 훈련", line: "지진, 불, 큰비 때 할 일 고르기", how: "그 자리에 있다고 생각하고 가장 안전한 행동을 골라요." },
  { id: "tricks", hall: "trend", emoji: "📊", name: "그래프 속임수 찾기", line: "눈을 속이는 그래프 알아채기", how: "그래프를 꼼꼼히 보고 알맞은 설명을 골라요. 속임수가 없을 때도 있어요." },
  { id: "spread", hall: "trend", emoji: "📣", name: "유행 퍼지기 실험", line: "100명 마을에 유행 퍼뜨리기", how: "막대를 움직여 조건을 정하고 20일을 돌려 봐요." },
  { id: "desk", hall: "news", emoji: "📝", name: "육하원칙 기자", line: "기사에서 누가, 언제, 어디서 찾기", how: "기사를 읽고 묻는 부분을 눌러요." },
  { id: "fact", hall: "news", emoji: "⚖️", name: "사실과 의견", line: "확인할 수 있는 말과 생각 가르기", how: "자료로 확인할 수 있으면 사실, 사람마다 다를 수 있으면 의견이에요." },
  { id: "plate", hall: "cooking", emoji: "🍱", name: "균형 식판", line: "손님에게 맞는 한 끼 차리기", how: "음식 다섯 가지를 골라 손님의 부탁을 모두 들어줘요." },
  { id: "measure", hall: "cooking", emoji: "🥄", name: "계량 공방", line: "컵과 숟가락으로 딱 맞게 담기", how: "가장 적은 횟수로 딱 맞게 담아 보세요." },
  { id: "nation", hall: "tour", emoji: "🗺️", name: "나라 수수께끼", line: "음식과 인사말로 나라 맞히기", how: "단서를 적게 볼수록 점수가 높아요." },
  { id: "fixer", hall: "tour", emoji: "🧳", name: "여행 해결사", line: "여행 중 생긴 일을 영어로 풀기", how: "가장 알맞은 말과 행동을 골라요." },
  { id: "cleaner", hall: "ai", emoji: "🧹", name: "데이터 청소부", line: "AI가 배울 자료 골라내기", how: "고양이와 강아지를 구별하는 AI에게 줄 자료예요. 알맞은 통에 담아요." },
  { id: "sieve", hall: "ai", emoji: "🎚️", name: "판단의 선 긋기", line: "AI가 어디부터 막을지 정하기", how: "선을 옮겨 가며 부탁에 가장 잘 맞는 자리를 찾아요." },
  { id: "fork", hall: "library", emoji: "🛤️", name: "갈림길 이야기", line: "고를 때마다 달라지는 이야기", how: "주인공이 되어 길을 골라요. 결말을 더 찾을수록 별이 늘어요." },
  { id: "plot", hall: "library", emoji: "📜", name: "이야기 차례", line: "옛이야기 장면을 순서대로 놓기", how: "먼저 일어난 일부터 차례대로 눌러요." },
  { id: "sudoku", hall: "math", emoji: "🔢", name: "작은 스도쿠", line: "1부터 4까지 겹치지 않게 넣기", how: "가로줄, 세로줄, 굵은 네모마다 1, 2, 3, 4가 한 번씩 들어가요. 칸을 누르면 숫자가 바뀌어요." },
  { id: "stroke", hall: "math", emoji: "✏️", name: "한붓그리기", line: "손을 떼지 않고 한 번에 그리기", how: "점을 차례로 눌러 모든 선을 한 번씩만 지나요. 그릴 수 없는 그림도 있어요." },
  { id: "who", hall: "history", emoji: "🎩", name: "인물 수수께끼", line: "세 가지 단서로 옛사람 맞히기", how: "단서를 적게 볼수록 점수가 높아요." },
  { id: "era", hall: "history", emoji: "🗄️", name: "시대별 유물 창고", line: "유물을 알맞은 시대에 넣기", how: "유물이 만들어진 때를 골라요." },
  { id: "haggle", hall: "economy", emoji: "🤝", name: "벼룩시장 흥정", line: "예의 있게 값을 깎아 사기", how: "부를 값을 정해 말해 보세요. 너무 낮게 부르면 상대의 마음이 상해요." },
  { id: "town", hall: "economy", emoji: "🏘️", name: "우리 마을 예산", line: "세금을 어디에 쓸지 정하기", how: "급한 일은 꼭 넣고, 남은 돈으로 더 많은 사람을 도와요." },
  { id: "link", hall: "trivia", emoji: "🧩", name: "끼리끼리 묶기", line: "낱말 16개를 네 묶음으로", how: "서로 이어지는 낱말 네 개를 골라요." },
  { id: "initials", hall: "trivia", emoji: "🔤", name: "초성 퀴즈", line: "첫소리만 보고 낱말 맞히기", how: "뜻풀이와 첫소리를 보고 낱말을 적어요." },
];

export const extraOf = (id: string) => EXTRAS.find((e) => e.id === id);
export const extrasOf = (hall: HallId) => EXTRAS.filter((e) => e.hall === hall);
