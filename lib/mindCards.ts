/** The seven-day walk in the meditation hall: one short card a day, then one thankful line in the journal. */
export type MindCard = { title: string; emoji: string; body: string[]; tryIt: string; ask: string };

export const MIND_CARDS: MindCard[] = [
  {
    title: "숨 느끼기",
    emoji: "🌬️",
    body: ["우리는 하루 종일 숨을 쉬지만 잘 알아차리지 못해요.", "숨이 들어올 때 코끝이 시원한지, 나갈 때 따뜻한지 느껴 보세요."],
    tryIt: "눈을 감고 천천히 세 번 숨 쉬어 보세요.",
    ask: "오늘 숨 쉬듯 늘 곁에 있어서 고마운 것은?",
  },
  {
    title: "소리 찾기",
    emoji: "👂",
    body: ["조용히 있으면 안 들리던 소리가 들려요.", "좋은 소리, 싫은 소리로 나누지 말고 ‘아, 이런 소리가 있네’ 하고 들어 보세요."],
    tryIt: "지금 들리는 소리를 세 가지 찾아보세요.",
    ask: "오늘 들은 말이나 소리 중에 고마웠던 것은?",
  },
  {
    title: "마음 날씨",
    emoji: "⛅",
    body: ["마음에도 날씨가 있어요. 맑은 날도 있고 비 오는 날도 있어요.", "흐린 마음이 나쁜 것은 아니에요. 날씨처럼 지나가고 또 바뀌어요."],
    tryIt: "지금 내 마음은 어떤 날씨인지 속으로 말해 보세요.",
    ask: "오늘 내 마음을 조금 맑게 해 준 것은?",
  },
  {
    title: "내 몸에게 인사",
    emoji: "🖐️",
    body: ["발은 나를 데려다주고, 손은 연필과 숟가락을 잡아 줘요.", "어깨에 힘이 들어가 있다면 툭 내려놓아도 괜찮아요."],
    tryIt: "주먹을 꼭 쥐었다가 천천히 펴 보세요.",
    ask: "오늘 내 몸이 해 준 고마운 일은?",
  },
  {
    title: "천천히 맛보기",
    emoji: "🍎",
    body: ["늘 먹던 것도 천천히 먹으면 새로운 맛이 나요.", "이 음식이 나에게 오기까지 애쓴 사람들도 떠올려 보세요."],
    tryIt: "다음에 먹을 첫 한 입은 열 번 꼭꼭 씹어 보세요.",
    ask: "오늘 맛있게 먹은 것과 고마운 사람은?",
  },
  {
    title: "다정한 말",
    emoji: "💬",
    body: ["친구가 실수하면 ‘괜찮아’ 하고 말해 주지요.", "나에게도 그렇게 말해 주세요. 실수는 배우는 중이라는 뜻이에요."],
    tryIt: "나에게 ‘오늘도 애썼어’ 하고 말해 보세요.",
    ask: "오늘 나 자신에게 고마운 점은?",
  },
  {
    title: "고마움 돌려주기",
    emoji: "🎁",
    body: ["일곱 날 동안 고마운 것들을 찾아 걸어왔어요.", "고마운 마음은 말로 전하면 두 사람이 함께 따뜻해져요."],
    tryIt: "한 사람을 골라 ‘고마워’ 하고 말해 보세요.",
    ask: "이번 산책에서 가장 고마웠던 것은?",
  },
];

/** Which card is open today. `days` holds the day each card of this round was finished. */
export function mindToday(days: string[], today: string) {
  const done = Math.min(days.length, MIND_CARDS.length);
  const doneToday = days.includes(today);
  return { done, doneToday, finished: done === MIND_CARDS.length, open: doneToday ? done - 1 : Math.min(done, MIND_CARDS.length - 1) };
}
