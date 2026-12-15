import type { Course } from "./types";

export const english: Course = {
  id: "english",
  title: "기초 영어",
  emoji: "🇬🇧",
  description: "인사부터 여행 영어까지, 바로 쓰는 기초 영어 5강",
  lessons: [
    {
      id: "en-1",
      title: "1강. 인사하기",
      body: [
        "영어 인사는 시간과 상황에 따라 달라요. 아침에는 Good morning, 오후에는 Good afternoon, 저녁에는 Good evening을 써요.",
        "친구 사이에는 Hi, Hey, What's up? 처럼 가볍게 인사해요. 처음 만난 사람에게는 Nice to meet you.라고 말해요.",
        "헤어질 때는 Goodbye, See you later, Have a nice day! 를 쓸 수 있어요.",
      ],
      examples: [
        { en: "Good morning! How are you?", ko: "좋은 아침이에요! 잘 지내요?" },
        { en: "I'm fine, thank you. And you?", ko: "잘 지내요, 고마워요. 당신은요?" },
        { en: "Nice to meet you.", ko: "만나서 반가워요." },
        { en: "See you later!", ko: "나중에 봐요!" },
      ],
      quiz: [
        { q: "처음 만난 사람에게 하는 인사는?", choices: ["See you later.", "Nice to meet you.", "Good night."], answer: 1 },
        { q: "저녁에 만났을 때 하는 인사는?", choices: ["Good evening.", "Good morning.", "Good afternoon."], answer: 0 },
        { q: "'How are you?'에 알맞은 대답은?", choices: ["I'm 10 years old.", "I'm fine, thanks.", "Nice to meet you."], answer: 1 },
      ],
    },
    {
      id: "en-2",
      title: "2강. 자기소개",
      body: [
        "자기소개는 이름, 나이, 사는 곳, 좋아하는 것 순서로 하면 쉬워요.",
        "My name is ~ (제 이름은 ~예요), I'm from ~ (~에서 왔어요), I like ~ (~를 좋아해요) 세 가지 문장을 먼저 익혀요.",
        "직업이나 학년은 I'm a student. / I'm a teacher. 처럼 a(an)를 붙여서 말해요.",
      ],
      examples: [
        { en: "My name is Minji.", ko: "제 이름은 민지예요." },
        { en: "I'm from Seoul, Korea.", ko: "저는 한국 서울에서 왔어요." },
        { en: "I like playing soccer.", ko: "저는 축구하는 것을 좋아해요." },
        { en: "I'm a student.", ko: "저는 학생이에요." },
      ],
      quiz: [
        { q: "'저는 부산에서 왔어요'를 영어로?", choices: ["I'm from Busan.", "I like Busan.", "My name is Busan."], answer: 0 },
        { q: "빈칸에 알맞은 말: I'm ___ engineer.", choices: ["a", "an", "the"], answer: 1, explain: "모음 소리로 시작하는 단어 앞에는 an을 써요." },
        { q: "'I like reading books.'의 뜻은?", choices: ["저는 책을 써요.", "저는 책 읽는 것을 좋아해요.", "저는 책을 샀어요."], answer: 1 },
      ],
    },
    {
      id: "en-3",
      title: "3강. 현재 시제",
      body: [
        "현재 시제는 습관이나 늘 사실인 일을 말할 때 써요. I play tennis every Sunday.",
        "주어가 he, she, it 처럼 3인칭 단수이면 동사 끝에 -s 나 -es를 붙여요. She plays, He watches.",
        "부정문은 don't / doesn't + 동사원형, 의문문은 Do / Does + 주어 + 동사원형으로 만들어요.",
      ],
      examples: [
        { en: "I drink milk every morning.", ko: "나는 매일 아침 우유를 마셔요." },
        { en: "She goes to school by bus.", ko: "그녀는 버스로 학교에 가요." },
        { en: "He doesn't like spicy food.", ko: "그는 매운 음식을 좋아하지 않아요." },
        { en: "Do you speak English?", ko: "영어 할 줄 아세요?" },
      ],
      quiz: [
        { q: "빈칸: She ___ to music every day.", choices: ["listen", "listens", "listening"], answer: 1 },
        { q: "빈칸: ___ he play the piano?", choices: ["Do", "Does", "Is"], answer: 1 },
        { q: "올바른 문장은?", choices: ["He don't eat meat.", "He doesn't eats meat.", "He doesn't eat meat."], answer: 2 },
      ],
    },
    {
      id: "en-4",
      title: "4강. 과거 시제",
      body: [
        "이미 끝난 일은 과거 시제로 말해요. 규칙 동사는 끝에 -ed를 붙여요. play → played, watch → watched.",
        "불규칙 동사는 모양이 바뀌어요. go → went, eat → ate, see → saw, have → had.",
        "부정문과 의문문은 did를 써요. I didn't go. / Did you eat? 이때 동사는 원형으로 돌아가요.",
      ],
      examples: [
        { en: "I watched a movie yesterday.", ko: "나는 어제 영화를 봤어요." },
        { en: "We went to the beach last summer.", ko: "우리는 지난 여름 바닷가에 갔어요." },
        { en: "Did you finish your homework?", ko: "숙제 다 했어요?" },
        { en: "She didn't come to the party.", ko: "그녀는 파티에 오지 않았어요." },
      ],
      quiz: [
        { q: "'eat'의 과거형은?", choices: ["eated", "ate", "eaten"], answer: 1 },
        { q: "빈칸: Did you ___ him yesterday?", choices: ["see", "saw", "seen"], answer: 0, explain: "did 뒤에는 동사원형!" },
        { q: "'나는 어제 축구를 했다'는?", choices: ["I play soccer yesterday.", "I played soccer yesterday.", "I playing soccer yesterday."], answer: 1 },
      ],
    },
    {
      id: "en-5",
      title: "5강. 여행 영어",
      body: [
        "여행에서 가장 많이 쓰는 표현은 부탁하기예요. Can I ~? / Could you ~? 를 쓰면 공손하게 들려요.",
        "길을 물을 때는 Where is ~? 또는 How do I get to ~? 를 써요.",
        "가게나 식당에서는 How much is this? (이거 얼마예요?), I'd like ~ (~로 주세요) 가 유용해요.",
      ],
      examples: [
        { en: "Where is the subway station?", ko: "지하철역이 어디예요?" },
        { en: "How much is this?", ko: "이거 얼마예요?" },
        { en: "I'd like a coffee, please.", ko: "커피 한 잔 주세요." },
        { en: "Could you take a picture for us?", ko: "사진 좀 찍어 주실 수 있나요?" },
      ],
      quiz: [
        { q: "가격을 물을 때 쓰는 표현은?", choices: ["How much is this?", "How are you?", "Where is this?"], answer: 0 },
        { q: "'물 한 잔 주세요'에 가장 알맞은 것은?", choices: ["I'd like a glass of water, please.", "I like water.", "Where is water?"], answer: 0 },
        { q: "길을 물을 때 쓰는 표현은?", choices: ["Can I have the bill?", "How do I get to the museum?", "Nice to meet you."], answer: 1 },
      ],
    },
  ],
  finalExam: [
    { q: "아침 인사로 알맞은 것은?", choices: ["Good night.", "Good morning.", "Good evening."], answer: 1 },
    { q: "빈칸: I'm ___ artist.", choices: ["a", "an", "the"], answer: 1 },
    { q: "'저는 한국에서 왔어요'는?", choices: ["I'm from Korea.", "I like Korea.", "I go Korea."], answer: 0 },
    { q: "빈칸: My brother ___ games every day.", choices: ["play", "plays", "played"], answer: 1 },
    { q: "올바른 의문문은?", choices: ["Does she likes cats?", "Do she like cats?", "Does she like cats?"], answer: 2 },
    { q: "'go'의 과거형은?", choices: ["goed", "went", "gone"], answer: 1 },
    { q: "빈칸: I didn't ___ breakfast.", choices: ["eat", "ate", "eats"], answer: 0 },
    { q: "'계산서 주세요'에 알맞은 표현은?", choices: ["Can I have the bill, please?", "How much is it?", "I'd like a menu."], answer: 0 },
    { q: "'화장실이 어디예요?'는?", choices: ["Where is the restroom?", "What is the restroom?", "How is the restroom?"], answer: 0 },
    { q: "'See you later!'의 뜻은?", choices: ["처음 뵙겠습니다!", "나중에 봐요!", "잘 먹겠습니다!"], answer: 1 },
  ],
};
