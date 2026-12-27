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

/** The second walk, about the people and the world around you. Walks take turns, so coming back is not the same week again. */
export const MIND_CARDS_2: MindCard[] = [
  {
    title: "발밑 느끼기",
    emoji: "👣",
    body: ["걷는 동안 발은 땅과 수천 번 인사해요.", "뒤꿈치, 발바닥, 발가락이 차례로 닿는 것을 느껴 보세요."],
    tryIt: "열 걸음만 아주 천천히 걸어 보세요.",
    ask: "오늘 걸어서 갈 수 있어 좋았던 곳은?",
  },
  {
    title: "하늘 보기",
    emoji: "🌌",
    body: ["하늘은 한 번도 같은 모습이었던 적이 없어요.", "고개를 들면 어깨도 함께 펴져요."],
    tryIt: "창가로 가서 하늘을 열까지 세며 바라보세요.",
    ask: "오늘 본 것 중에 예뻐서 고마웠던 것은?",
  },
  {
    title: "끝까지 들어 주기",
    emoji: "🧏",
    body: ["누가 말할 때 우리는 벌써 대답을 생각하곤 해요.", "끝까지 들어 주는 것은 큰 선물이에요."],
    tryIt: "오늘 한 사람의 말을 끊지 않고 끝까지 들어 보세요.",
    ask: "오늘 내 이야기를 들어 준 사람은?",
  },
  {
    title: "화가 날 때",
    emoji: "🌋",
    body: ["화는 나쁜 것이 아니라 ‘이건 나에게 소중해’라는 신호예요.", "숨을 세 번 쉬는 동안 뜨거움이 조금 내려가요."],
    tryIt: "손을 배에 대고 길게 세 번 내쉬어 보세요.",
    ask: "오늘 잘 참았거나 잘 말한 나에게 고마운 점은?",
  },
  {
    title: "기다리는 시간",
    emoji: "🚏",
    body: ["줄을 서거나 차를 기다릴 때는 잠깐 쉬는 시간이에요.", "휴대폰을 꺼내기 전에 숨을 한 번 쉬어 보세요."],
    tryIt: "다음에 기다릴 때 주위에서 초록색을 세 개 찾아보세요.",
    ask: "오늘 기다린 끝에 만난 좋은 것은?",
  },
  {
    title: "보이지 않는 도움",
    emoji: "🧺",
    body: ["깨끗한 길, 따뜻한 밥, 켜진 불 뒤에는 누군가의 일이 있어요.", "이름은 몰라도 고마워할 수 있어요."],
    tryIt: "지금 쓰는 물건 하나를 골라 누가 만들었을지 떠올려 보세요.",
    ask: "오늘 나를 몰래 도와준 사람은 누구일까요?",
  },
  {
    title: "한 주 돌아보기",
    emoji: "🌱",
    body: ["일곱 날 전의 나와 지금의 나는 조금 달라요.", "작은 씨앗은 자라는 동안 티가 나지 않아요. 그래도 자라고 있어요."],
    tryIt: "이번 주에 새로 알게 된 내 모습을 하나 떠올려 보세요.",
    ask: "이번 산책을 마친 나에게 해 주고 싶은 말은?",
  },
];

/** The cards of the walk you are on. `rounds` counts finished walks, and goes up the moment the seventh card is done. */
export const deckOf = (rounds: number, finished: boolean) => ((rounds - (finished ? 1 : 0)) % 2 === 1 ? MIND_CARDS_2 : MIND_CARDS);

/** Which card is open today. `days` holds the day each card of this round was finished. */
export function mindToday(days: string[], today: string) {
  const done = Math.min(days.length, MIND_CARDS.length);
  const doneToday = days.includes(today);
  return { done, doneToday, finished: done === MIND_CARDS.length, open: doneToday ? done - 1 : Math.min(done, MIND_CARDS.length - 1) };
}
