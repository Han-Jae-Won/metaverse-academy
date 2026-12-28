import { shuffle } from "../cookRecipes";

/** One moment of a scene: what happens, and what you could say or do. The first option is the good one. */
export type Turn = {
  emoji: string;
  /** Who speaks, or where you are. */
  who: string;
  /** English that is read aloud. */
  en?: string;
  ko: string;
  options: { text: string; ko?: string; say: string }[];
};
export type Scene = { id: string; title: string; turns: Turn[] };

const o = (text: string, ko: string, say: string) => ({ text, ko, say });
const d = (text: string, say: string) => ({ text, say });

export const ROLE_SCENES: Scene[] = [
  {
    id: "cafe",
    title: "카페에서 주문하기",
    turns: [
      { emoji: "☕", who: "점원", en: "Hi there! What can I get for you?", ko: "안녕하세요! 무엇을 드릴까요?", options: [
        o("Can I get a hot chocolate, please?", "핫초코 한 잔 주시겠어요?", "Can I get ..., please? 는 주문할 때 가장 많이 쓰는 말이에요."),
        o("I am a hot chocolate.", "저는 핫초코예요.", "I am ...은 내가 핫초코라는 뜻이 돼요."),
        o("Yes, I can.", "네, 할 수 있어요.", "무엇을 원하는지 물었으니 메뉴를 말해야 해요."),
      ] },
      { emoji: "🥤", who: "점원", en: "Sure. What size would you like?", ko: "네. 어떤 크기로 드릴까요?", options: [
        o("Medium, please.", "중간 크기로 주세요.", "크기만 말하고 please를 붙이면 짧고 공손해요."),
        o("Two hours, please.", "두 시간이요.", "two hours는 시간이에요. 크기를 물었어요."),
        o("It is delicious.", "맛있어요.", "아직 마시기 전이고, 크기를 물었어요."),
      ] },
      { emoji: "🪑", who: "점원", en: "For here or to go?", ko: "드시고 가세요, 가져가세요?", options: [
        o("To go, please.", "가져갈게요.", "가져가면 to go, 먹고 가면 for here라고 해요."),
        o("I go to school.", "저는 학교에 다녀요.", "to go는 여기서 '포장'이라는 뜻이에요."),
        o("Here you are.", "여기 있어요.", "Here you are.는 물건을 건넬 때 쓰는 말이에요."),
      ] },
      { emoji: "💳", who: "점원", en: "That's four fifty. Cash or card?", ko: "4달러 50센트예요. 현금인가요, 카드인가요?", options: [
        o("Card, please.", "카드로 할게요.", "둘 가운데 하나를 골라 please를 붙였어요."),
        o("No, thank you.", "아니요, 괜찮아요.", "둘 중 하나를 고르는 물음이라 아니요로 답할 수 없어요."),
        o("It's four o'clock.", "네 시예요.", "four fifty는 여기서 시각이 아니라 값이에요."),
      ] },
      { emoji: "😊", who: "점원", en: "Here's your drink. Have a great day!", ko: "음료 나왔습니다. 좋은 하루 보내세요!", options: [
        o("Thanks! You too!", "고마워요! 당신도요!", "You too!는 같은 인사를 돌려줄 때 써요."),
        o("Nice to meet you.", "만나서 반가워요.", "처음 만났을 때 하는 인사예요. 헤어질 때는 어색해요."),
        o("I'm sorry.", "미안해요.", "사과할 일이 아니에요."),
      ] },
    ],
  },
  {
    id: "pharmacy",
    title: "약국에서 말하기",
    turns: [
      { emoji: "💊", who: "약사", en: "Hello. How can I help you?", ko: "안녕하세요. 무엇을 도와드릴까요?", options: [
        o("I have a sore throat.", "목이 아파요.", "아픈 곳은 I have ...로 말해요."),
        o("I have a nice day.", "저는 좋은 하루가 있어요.", "인사말과 섞였어요. 어디가 아픈지 말해 보세요."),
        o("I can help you.", "제가 도와드릴게요.", "도움을 받는 사람은 나예요."),
      ] },
      { emoji: "🗓️", who: "약사", en: "How long have you had it?", ko: "언제부터 그랬어요?", options: [
        o("Since yesterday.", "어제부터요.", "Since는 '그때부터 지금까지'라는 뜻이에요."),
        o("Five meters.", "5미터요.", "여기서 How long은 길이가 아니라 시간을 물어요."),
        o("Tomorrow morning.", "내일 아침이요.", "이미 시작된 일을 물었어요."),
      ] },
      { emoji: "⚠️", who: "약사", en: "Are you allergic to any medicine?", ko: "알레르기가 있는 약이 있나요?", options: [
        o("No, not that I know of.", "아니요, 제가 알기로는 없어요.", "모르는 것까지 장담하지 않는 자연스러운 대답이에요."),
        o("Yes, I like medicine.", "네, 약을 좋아해요.", "allergic to는 좋아한다는 뜻이 아니에요. 알레르기가 있다는 뜻이에요."),
        o("It is on the left.", "왼쪽에 있어요.", "길을 알려 줄 때 쓰는 말이에요."),
      ] },
      { emoji: "🕗", who: "약사", en: "Take one tablet after each meal.", ko: "식사하고 나서 한 알씩 드세요.", options: [
        o("So, three times a day?", "그럼 하루에 세 번이지요?", "들은 말을 내 말로 되물어 확인하면 안전해요."),
        o("So, before I eat?", "그럼 먹기 전에요?", "after each meal은 식사한 뒤예요."),
        o("So, three at once?", "그럼 한꺼번에 세 알이요?", "one tablet은 한 알이에요. 약은 정해진 만큼만 먹어요."),
      ] },
      { emoji: "👋", who: "약사", en: "If it gets worse, see a doctor.", ko: "더 나빠지면 병원에 가세요.", options: [
        o("I will. Thank you for your help.", "그럴게요. 도와주셔서 고맙습니다.", "I will.은 그렇게 하겠다는 약속이에요."),
        o("I see a movie.", "저는 영화를 봐요.", "see a doctor는 진료를 받는다는 뜻이에요."),
        o("You're welcome.", "천만에요.", "고맙다는 말을 들었을 때 하는 대답이에요."),
      ] },
    ],
  },
  {
    id: "street",
    title: "길 묻고 알려 주기",
    turns: [
      { emoji: "🙋", who: "나 (길을 묻고 싶어요)", ko: "지나가는 사람에게 말을 걸어 볼까요?", options: [
        o("Excuse me. Could you help me?", "실례합니다. 도와주실 수 있나요?", "Excuse me.로 시작하면 누구에게나 공손해요."),
        o("Hey, you!", "야, 너!", "처음 보는 사람에게는 무례하게 들려요."),
        o("Good night.", "안녕히 주무세요.", "밤에 헤어지거나 잠들 때 하는 인사예요."),
      ] },
      { emoji: "🚶", who: "지나가는 사람", en: "Of course. Where are you going?", ko: "물론이죠. 어디에 가세요?", options: [
        o("I'm looking for the subway station.", "지하철역을 찾고 있어요.", "look for는 찾는다는 뜻이에요."),
        o("I'm looking at the subway station.", "지하철역을 보고 있어요.", "look at은 바라본다는 뜻이에요. for와 at이 달라요."),
        o("I'm from Korea.", "저는 한국에서 왔어요.", "어디서 왔는지가 아니라 어디로 가는지 물었어요."),
      ] },
      { emoji: "➡️", who: "지나가는 사람", en: "Go straight for two blocks and turn right.", ko: "두 블록 곧장 가서 오른쪽으로 도세요.", options: [
        o("Two blocks, then right. Got it.", "두 블록 가서 오른쪽. 알겠어요.", "들은 길을 다시 말하면 잘못 들었는지 바로 알 수 있어요."),
        o("Right now, two blocks?", "지금 당장 두 블록이요?", "turn right는 오른쪽으로 돌라는 뜻이에요."),
        o("Yes, that's right side.", "네, 그건 오른쪽이에요.", "곧장 간다는 앞부분이 빠졌어요."),
      ] },
      { emoji: "⏱️", who: "나 (얼마나 걸릴까요?)", ko: "걸리는 시간을 물어보세요.", options: [
        o("How long does it take on foot?", "걸어서 얼마나 걸려요?", "take는 시간이 걸린다, on foot은 걸어서라는 뜻이에요."),
        o("How much is it on foot?", "걸어서 얼마예요?", "How much는 값을 물을 때 써요."),
        o("How old is it?", "그건 몇 살이에요?", "How old는 나이를 물어요."),
      ] },
      { emoji: "🙏", who: "지나가는 사람", en: "About five minutes. You can't miss it.", ko: "5분쯤이요. 금방 찾을 거예요.", options: [
        o("Thank you so much!", "정말 고맙습니다!", "You can't miss it.은 쉽게 찾을 수 있다는 뜻이에요."),
        o("I miss you, too.", "나도 보고 싶어요.", "여기서 miss는 놓친다는 뜻이에요."),
        o("Why can't I?", "왜 안 되나요?", "못 하게 막는 말이 아니라 쉽게 찾는다는 말이에요."),
      ] },
    ],
  },
];

export const TRIP_SCENES: Turn[] = [
  { emoji: "🛂", who: "공항으로 가는 길", ko: "여권이 보이지 않아요. 가방을 다 뒤져도 없어요. 무엇부터 할까요?", options: [
    o("I lost my passport. Where is the Korean embassy?", "여권을 잃어버렸어요. 한국 대사관이 어디예요?", "대사관이나 총영사관에서 긴급 여권을 만들 수 있어요. 여권 사본이 있으면 더 빨라요."),
    o("I'll go to the airport without it.", "그냥 공항에 갈게요.", "여권이 없으면 비행기를 탈 수 없어요."),
    o("Can I borrow your passport?", "당신 여권을 빌려도 될까요?", "다른 사람의 여권을 쓰는 것은 범죄예요."),
  ] },
  { emoji: "🥜", who: "식당", en: "Our special today is noodles with peanut sauce.", ko: "나는 땅콩 알레르기가 있어요. 어떻게 말할까요?", options: [
    o("I'm allergic to peanuts. Is there a dish without them?", "땅콩 알레르기가 있어요. 땅콩이 없는 요리가 있나요?", "알레르기는 꼭 먼저, 분명하게 말해야 해요."),
    o("I don't like peanuts very much.", "땅콩을 별로 안 좋아해요.", "싫어한다고만 하면 조금은 들어가도 된다고 여길 수 있어요."),
    o("Just a little is fine.", "조금은 괜찮아요.", "알레르기가 있으면 적은 양도 위험할 수 있어요."),
  ] },
  { emoji: "🧳", who: "수하물 찾는 곳", ko: "모두 짐을 찾았는데 내 가방만 나오지 않아요.", options: [
    o("My bag didn't come out. Here is my baggage tag.", "제 가방이 안 나왔어요. 여기 수하물 표예요.", "공항을 나가기 전에 수하물 표를 들고 항공사 창구에 바로 신고해요."),
    o("I'll take this bag instead.", "대신 이 가방을 가져갈게요.", "다른 사람의 가방이에요."),
    o("I'll call next week.", "다음 주에 전화할게요.", "공항을 나서기 전에 신고해야 찾기 쉬워요."),
  ] },
  { emoji: "🚆", who: "기차역", en: "The train to London left five minutes ago.", ko: "타려던 기차가 5분 전에 떠났어요.", options: [
    o("When is the next train? Can I still use this ticket?", "다음 기차는 언제예요? 이 표를 쓸 수 있나요?", "다음 차 시각과 표를 쓸 수 있는지를 함께 물으면 한 번에 풀려요."),
    o("Please bring the train back.", "기차를 돌려주세요.", "떠난 기차는 돌아오지 않아요."),
    o("I'll walk on the tracks.", "철길로 걸어갈게요.", "철길은 아주 위험해요. 절대 들어가면 안 돼요."),
  ] },
  { emoji: "🏨", who: "호텔 접수처", en: "I'm sorry, but I can't find your booking.", ko: "예약이 안 보인대요.", options: [
    o("Here is my confirmation number.", "여기 예약 번호예요.", "예약 확인 메일을 휴대폰에 저장해 두면 인터넷이 안 되어도 보여 줄 수 있어요."),
    o("You are a bad hotel.", "나쁜 호텔이네요.", "화를 내기 전에 확인할 수 있는 자료를 보여 주는 편이 빨라요."),
    o("I'll sleep in the lobby.", "로비에서 잘게요.", "예약 번호부터 보여 주세요."),
  ] },
  { emoji: "🧾", who: "식당 계산대", ko: "계산서에 시키지 않은 음식이 적혀 있어요.", options: [
    o("Excuse me, I think there's a mistake on the bill.", "저기요, 계산서가 잘못된 것 같아요.", "I think를 붙이면 따지는 느낌 없이 잘못을 알릴 수 있어요."),
    o("You're a thief!", "도둑이야!", "실수일 수 있어요. 차분히 확인을 부탁해요."),
    o("Never mind, I'll pay for it.", "괜찮아요, 그냥 낼게요.", "잘못된 계산은 고쳐 달라고 해도 돼요."),
  ] },
  { emoji: "🌡️", who: "숙소", ko: "친구가 갑자기 열이 많이 나고 숨쉬기 힘들어해요.", options: [
    o("My friend needs a doctor. Please call an ambulance.", "친구가 의사가 필요해요. 구급차를 불러 주세요.", "숨쉬기 힘들면 바로 도움을 불러요. 응급 번호는 나라마다 다르니 떠나기 전에 적어 두세요."),
    o("Let's wait until next week.", "다음 주까지 기다려 봐요.", "숨쉬기 힘든 것은 급한 신호예요."),
    o("Do you have a map?", "지도 있나요?", "지금은 의료진을 부르는 것이 먼저예요."),
  ] },
  { emoji: "🚕", who: "택시 앞", ko: "택시를 타기 전에 값이 걱정돼요.", options: [
    o("How much is it to the museum? Do you use a meter?", "박물관까지 얼마예요? 미터기를 쓰시나요?", "타기 전에 값이나 미터기를 확인하면 다툴 일이 줄어요."),
    o("Take all my money.", "제 돈을 다 가져가세요.", "타기 전에 값부터 물어요."),
    o("I'll ask after we arrive.", "도착해서 물어볼게요.", "도착한 뒤에는 값을 의논하기 어려워요."),
  ] },
];

export const SAFETY: Turn[] = [
  { emoji: "🏚️", who: "교실에서 지진", ko: "바닥이 크게 흔들려요. 물건이 떨어질 것 같아요.", options: [
    d("책상 아래로 들어가 머리를 보호하고 책상 다리를 잡는다", "크게 흔들리는 동안에는 몸을 숨기는 것이 먼저예요. 멈추면 밖으로 나가요."),
    d("흔들리는 동안 계단으로 뛰어나간다", "흔들릴 때 뛰면 넘어지거나 떨어지는 물건에 다쳐요."),
    d("창가에서 밖을 살핀다", "유리가 깨져 튈 수 있어요. 창문에서 떨어져요."),
  ] },
  { emoji: "🛗", who: "흔들림이 멈춘 뒤", ko: "건물 5층이에요. 밖으로 나가려고 해요.", options: [
    d("계단으로 내려가 넓은 공터로 간다", "승강기는 멈추거나 갇힐 수 있어요. 건물과 떨어진 넓은 곳으로 가요."),
    d("빨리 내려가려고 승강기를 탄다", "지진 뒤에는 승강기에 갇힐 수 있어요."),
    d("건물 벽에 바짝 붙어 선다", "간판이나 유리가 떨어질 수 있어요. 벽에서 떨어져요."),
  ] },
  { emoji: "🔥", who: "복도에 연기", ko: "불이 나서 연기가 차오르고 있어요. 나갈 길은 보여요.", options: [
    d("젖은 천으로 코와 입을 막고 낮은 자세로 나간다", "연기는 위로 모여요. 낮은 곳의 공기가 더 깨끗해요."),
    d("똑바로 서서 숨을 크게 쉬며 뛴다", "연기를 마시면 금세 정신을 잃을 수 있어요."),
    d("옷과 가방을 챙기러 방으로 돌아간다", "물건보다 목숨이 먼저예요. 나온 뒤에도 다시 들어가지 않아요."),
  ] },
  { emoji: "🚪", who: "문 앞에서", ko: "불이 났을 때 닫힌 방문을 열려고 해요. 손잡이가 뜨거워요.", options: [
    d("문을 열지 않고 다른 길을 찾는다", "문이 뜨거우면 바로 뒤에 불이 있다는 뜻이에요."),
    d("장갑을 끼고 얼른 연다", "문을 여는 순간 불길이 밀려들 수 있어요."),
    d("문을 발로 찬다", "문 뒤의 불길이 방으로 들어와요."),
  ] },
  { emoji: "🍳", who: "부엌", ko: "프라이팬 기름에 불이 붙었어요.", options: [
    d("불을 끄고 뚜껑을 덮어 공기를 막는다", "공기를 막으면 불이 꺼져요. 커지면 바로 피하고 119에 신고해요."),
    d("물을 붓는다", "물이 기름 아래로 들어가 끓으면서 불붙은 기름이 사방으로 튀어요."),
    d("프라이팬을 들고 밖으로 나간다", "뜨거운 기름이 쏟아질 수 있어요."),
  ] },
  { emoji: "🌧️", who: "지하 주차장", ko: "큰비가 내려 지하로 빗물이 흘러들어 와요. 차가 안에 있어요.", options: [
    d("차를 두고 바로 위로 올라간다", "물은 생각보다 훨씬 빨리 차요. 지하에서는 곧바로 나와야 해요."),
    d("얼른 내려가 차를 빼 온다", "차를 빼러 갔다가 갇히는 사고가 있었어요. 절대 내려가지 않아요."),
    d("물이 무릎까지 오면 나간다", "무릎까지 차면 물의 힘 때문에 문을 열기 어려워요."),
  ] },
  { emoji: "⚡", who: "들판", ko: "캠핑하는데 가까이에서 천둥이 쳐요.", options: [
    d("건물이나 자동차 안으로 들어간다", "마지막 천둥소리를 듣고 30분은 안에서 기다려요."),
    d("큰 나무 아래에서 비를 피한다", "번개는 높은 것에 잘 떨어져요. 나무 아래는 위험해요."),
    d("우산을 높이 들고 걷는다", "뾰족하고 높은 물건은 위험해요."),
  ] },
  { emoji: "☀️", who: "한여름 운동장", ko: "친구가 어지럽고 속이 메스껍다고 해요. 얼굴이 뜨거워요.", options: [
    d("그늘로 옮겨 옷을 느슨하게 하고 몸을 식힌다", "정신이 또렷하면 물을 조금씩 마시게 해요. 대답을 못 하면 물을 먹이지 말고 119를 불러요."),
    d("조금만 더 뛰면 나아진다고 말한다", "더위로 생긴 병은 계속하면 목숨까지 위험해져요."),
    d("두꺼운 담요를 덮어 준다", "몸이 더 뜨거워져요."),
  ] },
  { emoji: "🫀", who: "길에서", ko: "어른이 쓰러졌는데 불러도 대답이 없고 숨을 쉬지 않아요.", options: [
    d("119에 신고하고 가슴 압박을 시작하며 자동심장충격기를 부탁한다", "119에서 전화로 방법을 알려 줘요. 스피커폰으로 켜 두면 두 손을 쓸 수 있어요."),
    d("깨어날 때까지 지켜본다", "심장이 멈추면 몇 분 안에 뇌가 다쳐요. 기다리면 안 돼요."),
    d("물을 먹인다", "정신을 잃은 사람은 물에 숨이 막힐 수 있어요."),
  ] },
  { emoji: "💨", who: "집에서 가스 냄새", ko: "집에 들어왔는데 가스 냄새가 심하게 나요.", options: [
    d("밸브를 잠그고 창문을 연다", "그다음 밖으로 나가서 신고해요."),
    d("환풍기를 켠다", "스위치를 켤 때 생기는 작은 불꽃으로도 터질 수 있어요."),
    d("불을 켜고 어디서 새는지 본다", "전등 스위치도 누르면 안 돼요."),
  ] },
  { emoji: "🏖️", who: "바닷가", ko: "파도에 밀려 해변에서 자꾸 멀어져요. 헤엄쳐도 앞으로 가지 않아요.", options: [
    d("해변과 나란하게, 또는 비스듬히 헤엄쳐 물살을 벗어난다", "이안류는 폭이 좁은 편이에요. 옆으로 벗어난 다음 해변으로 와요. 헤엄이 서툴면 힘을 빼고 떠서 구조를 기다려요."),
    d("해변을 향해 온 힘으로 거슬러 헤엄친다", "물살이 사람보다 빨라 금세 지쳐요."),
    d("잠수해서 바닥을 걷는다", "숨이 막히고 물살에서 벗어나지 못해요."),
  ] },
  { emoji: "🧊", who: "겨울 호수", ko: "친구가 얼음이 깨져 물에 빠졌어요.", options: [
    d("119에 신고하고 긴 막대나 줄을 던져 준다", "얼음 위로 다가가면 나도 빠져요. 멀리서 잡을 것을 건네요."),
    d("뛰어가서 손을 잡아 준다", "친구 둘레의 얼음도 약해요. 함께 빠질 수 있어요."),
    d("혼자 집으로 가서 어른을 찾는다", "시간이 오래 걸려요. 그 자리에서 바로 신고해요."),
  ] },
];

export const pickTurns = (pool: Turn[], n: number, rnd: () => number = Math.random) => shuffle(pool, rnd).slice(0, n);
