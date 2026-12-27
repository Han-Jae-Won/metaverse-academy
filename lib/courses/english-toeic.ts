import type { Course, QuizQuestion } from "./types";

/**
 * TOEIC course. Every question and passage here was written for this site; none is copied from a real test.
 * The right choice is written first everywhere; the quiz shuffles the choices each time.
 */

/** Several questions about one script or passage, as in Parts 3, 4, 6 and 7. */
const about = (material: Pick<QuizQuestion, "listen" | "passage">, qs: QuizQuestion[]): QuizQuestion[] => qs.map((q) => ({ ...q, ...material }));

const REPLY = "들은 말에 가장 알맞은 대답은?";
const SCENE = "들은 문장과 맞는 사진은?";
const BLANK = "빈칸에 알맞은 말은?";

export const englishToeic: Course = {
  id: "english-toeic",
  title: "토익 첫걸음",
  emoji: "🎯",
  description: "파트 1부터 7까지 어떻게 나오고 어떻게 푸는지. 소리로 듣고 지문을 읽으며 익히는 토익 9강",
  lessons: [
    {
      id: "to-1",
      title: "1강. 시험 한눈에 보기와 파트 1 (사진)",
      body: [
        "토익(듣기·읽기)은 200문제를 약 2시간 동안 풀어요. 듣기(LC) 100문제 약 45분, 읽기(RC) 100문제 75분이고, 각각 495점씩 모두 990점 만점이에요.",
        "듣기는 파트 1 사진(6문제), 파트 2 묻고 답하기(25), 파트 3 대화(39), 파트 4 한 사람의 말(30)이에요. 읽기는 파트 5 문장 빈칸(30), 파트 6 글 빈칸(16), 파트 7 독해(54)예요.",
        "파트 1은 사진을 보며 네 문장을 듣고, 사진을 바르게 말한 것을 골라요. 문장은 시험지에 나오지 않아요. 사람 사진은 '무엇을 하고 있나'(is/are + -ing), 물건 사진은 '어디에 어떻게 있나'에 귀를 기울여요.",
        "함정이 두 가지 있어요. 사진에 없는 물건이 들리면 틀린 답이에요. 그리고 is putting on은 '입는 중', is wearing은 '입고 있는 상태'예요. 이미 입고 있으면 wearing이 맞아요.",
        "이 과정의 문제는 모두 연습용으로 새로 만든 것이에요. 토익(TOEIC)은 ETS의 상표이고, 이 학원은 ETS와 관계가 없어요. 접수와 최신 시험 안내는 토익 공식 사이트에서 확인하세요.",
      ],
      keyPoints: ["LC 100문제 약 45분 + RC 100문제 75분 = 990점", "파트 1: 동작은 -ing, 물건은 위치를 듣기", "사진에 없는 단어가 들리면 오답", "putting on(입는 중) ≠ wearing(입고 있음)"],
      examples: [
        { en: "A woman is typing on a keyboard.", ko: "여자가 키보드를 치고 있어요." },
        { en: "A man is wearing a helmet.", ko: "남자가 헬멧을 쓰고 있어요." },
        { en: "A man is putting on a jacket.", ko: "남자가 재킷을 입는 중이에요." },
        { en: "Some people are waiting in line.", ko: "사람들이 줄을 서서 기다리고 있어요." },
        { en: "Some boxes are stacked on the floor.", ko: "상자들이 바닥에 쌓여 있어요." },
        { en: "A bicycle is leaning against the wall.", ko: "자전거가 벽에 기대어 있어요." },
        { en: "The shelves are filled with books.", ko: "선반이 책으로 가득 차 있어요." },
      ],
      quiz: [
        { q: SCENE, listen: "She is watering some plants.", choices: ["🪴 여자가 화분에 물을 주는 사진", "🥤 여자가 물을 마시는 사진", "🌳 여자가 나무 아래 앉은 사진"], answer: 0, explain: "water는 '물을 주다'라는 동사로도 써요." },
        { q: SCENE, listen: "Some chairs are arranged around a table.", choices: ["🪑 탁자 둘레에 의자가 놓인 사진", "🚚 의자를 트럭에 싣는 사진", "🧹 탁자를 닦는 사진"], answer: 0, explain: "are arranged around는 '~ 둘레에 놓여 있다'예요." },
        { q: SCENE, listen: "He is wearing a safety helmet.", choices: ["👷 이미 안전모를 쓰고 있는 사진", "🤲 안전모를 막 쓰려는 사진", "🛒 안전모를 사는 사진"], answer: 0, explain: "wearing은 입거나 쓴 상태, putting on은 쓰는 동작이에요." },
        { q: SCENE, listen: "People are boarding a bus.", choices: ["🚌 사람들이 버스에 오르는 사진", "🚏 사람들이 버스에서 내리는 사진", "🧽 사람들이 버스를 닦는 사진"], answer: 0, explain: "board는 '타다', get off는 '내리다'예요." },
        { q: "토익 읽기(RC)는 몇 분 동안 푸나요?", choices: ["75분", "45분", "120분"], answer: 0, explain: "듣기 약 45분, 읽기 75분이에요." },
      ],
    },
    {
      id: "to-2",
      title: "2강. 파트 2: 묻고 답하기",
      body: [
        "파트 2는 짧은 말 하나와 대답 셋을 듣고 가장 자연스러운 대답을 골라요. 시험지에는 아무 글도 없어서 처음 두세 단어를 꼭 들어야 해요. 이 연습에서는 대답을 글로 보여 줘요.",
        "Who, When, Where, Why, What, How로 물으면 Yes나 No로 답할 수 없어요. Yes/No로 시작하는 보기는 바로 지워요.",
        "When과 Where는 소리가 비슷해서 헷갈려요. When에는 때, Where에는 장소나 사람(가지고 있는 사람)이 답이에요.",
        "질문에 나온 단어와 소리가 비슷한 말이 들리면 함정일 때가 많아요. copy(복사)를 물었는데 coffee가 들리는 식이에요.",
        "돌려 말하는 답도 자주 나와요. Where's the report?에 Ask Mina.(미나에게 물어보세요), I'm not sure.(잘 모르겠어요)는 거의 어떤 질문에도 어울려요.",
      ],
      keyPoints: ["첫 두세 단어(의문사)에 집중", "의문사 질문에 Yes/No는 오답", "비슷한 소리(copy/coffee)는 함정", "'잘 모르겠어요, ~에게 물어보세요'는 좋은 답"],
      examples: [
        { en: "When does the meeting start?", ko: "회의는 언제 시작해요?" },
        { en: "In about ten minutes.", ko: "10분쯤 뒤에요." },
        { en: "Who's in charge of the budget?", ko: "예산은 누가 맡고 있어요?" },
        { en: "Would you like tea or coffee?", ko: "차로 드릴까요, 커피로 드릴까요?" },
        { en: "Either is fine, thanks.", ko: "아무거나 좋아요, 고마워요." },
        { en: "Why don't we take a break?", ko: "잠깐 쉬는 게 어때요?" },
        { en: "Let me check the schedule.", ko: "일정을 확인해 볼게요." },
      ],
      quiz: [
        { q: REPLY, listen: "When will the shipment arrive?", choices: ["By Thursday afternoon.", "At the warehouse.", "Yes, it was heavy."], answer: 0, explain: "When(언제)으로 물었으니 때를 말한 답이에요." },
        { q: REPLY, listen: "Where can I find the printer?", choices: ["It's next to the elevator.", "About twenty pages.", "At three o'clock."], answer: 0, explain: "Where(어디)에는 장소로 답해요." },
        { q: REPLY, listen: "Who is leading the workshop?", choices: ["I think it's Ms. Park.", "No, it's in room five.", "It was very useful."], answer: 0, explain: "의문사 질문에 No로 시작하는 답은 지워요." },
        { q: REPLY, listen: "Why don't we eat outside today?", choices: ["That sounds great.", "Because it was closed.", "He's on the left side."], answer: 0, explain: "Why don't we ~?는 이유를 묻는 말이 아니라 '~하는 게 어때요?'라는 제안이에요." },
        { q: REPLY, listen: "Has the contract been signed yet?", choices: ["You should ask Mr. Kim.", "The sign is on the door.", "A new contact number."], answer: 0, explain: "'김 선생님께 물어보세요'라고 돌려 답했어요. sign, contact는 비슷한 소리 함정이에요." },
      ],
    },
    {
      id: "to-3",
      title: "3강. 파트 3: 두세 사람의 대화",
      body: [
        "파트 3은 대화 하나를 듣고 문제 세 개를 풀어요. 대화는 한 번만 들려줘요. 이 연습에서는 여러 번 들어도 괜찮아요.",
        "가장 중요한 요령은 '문제 먼저 읽기'예요. 대화가 나오기 전에 문제 세 개를 훑고, 무엇을 들어야 하는지 정해 두세요.",
        "문제는 보통 대화 순서대로 나와요. 첫 문제는 주제나 장소(처음), 둘째는 자세한 내용(가운데), 셋째는 다음에 할 일(끝)을 많이 물어요.",
        "What will the man do next?는 마지막 말에 답이 있어요. I'll ~, Let me ~, Could you ~? 가 들리면 집중하세요.",
        "정답은 대화의 말을 그대로 쓰지 않고 바꿔 말해요. call은 contact, buy는 purchase, a meeting at 3 → an appointment처럼요. 이걸 패러프레이징이라고 해요.",
      ],
      keyPoints: ["소리가 나오기 전에 문제 먼저 읽기", "문제 순서 = 대화 순서", "다음에 할 일은 마지막 말에", "정답은 다른 말로 바꿔서 나와요"],
      examples: [
        { en: "I'm calling about my order.", ko: "주문한 것 때문에 전화드려요." },
        { en: "I'm afraid we're out of stock.", ko: "죄송하지만 재고가 없어요." },
        { en: "Could you send me the file?", ko: "그 파일을 보내 주시겠어요?" },
        { en: "I'll take care of it right away.", ko: "바로 처리할게요." },
        { en: "Let me transfer you to the sales team.", ko: "영업팀으로 연결해 드릴게요." },
        { en: "The deadline has been moved to Friday.", ko: "마감이 금요일로 바뀌었어요." },
      ],
      quiz: [
        ...about(
          {
            listen:
              "M: Hi, I bought this lamp here last week, but it doesn't turn on.\nW: I'm sorry about that. Do you have your receipt?\nM: Yes, here it is. Could I get a new one?\nW: Let me check if we have another one in the back.",
          },
          [
            { q: "남자의 문제는 무엇인가요?", choices: ["산 물건이 고장 났어요.", "영수증을 잃어버렸어요.", "길을 잃었어요."], answer: 0, explain: "it doesn't turn on(켜지지 않아요)이라고 했어요." },
            { q: "대화하는 곳은 어디일까요?", choices: ["가게", "병원", "공항"], answer: 0, explain: "bought this lamp here, receipt에서 알 수 있어요." },
            { q: "여자는 다음에 무엇을 할까요?", choices: ["물건이 더 있는지 본다", "돈을 돌려준다", "수리 기사를 부른다"], answer: 0, explain: "Let me check if we have another one이 다음에 할 일이에요." },
          ],
        ),
        ...about(
          {
            listen:
              "W: Daniel, is the presentation ready for tomorrow?\nM: Almost. I still need the sales numbers from Lisa.\nW: She's out of the office today, but I have a copy. I'll email it to you.\nM: Thanks. That helps a lot.",
          },
          [
            { q: "남자에게 필요한 것은?", choices: ["판매 숫자 자료", "새 컴퓨터", "회의실 열쇠"], answer: 0, explain: "I still need the sales numbers라고 했어요." },
            { q: "여자는 무엇을 하겠다고 하나요?", choices: ["자료를 이메일로 보낸다", "리사에게 전화한다", "발표를 대신한다"], answer: 0, explain: "I'll email it to you. 끝부분의 I'll이 힌트예요." },
          ],
        ),
      ],
    },
    {
      id: "to-4",
      title: "4강. 파트 4: 한 사람의 말",
      body: [
        "파트 4는 한 사람이 길게 말하는 것을 듣고 문제 세 개를 풀어요. 전화 메시지, 안내 방송, 광고, 뉴스, 회의 말머리, 관광 안내가 자주 나와요.",
        "종류마다 순서가 거의 정해져 있어요. 전화 메시지는 '누구인지 → 왜 전화했는지 → 해 달라는 일(다시 전화 주세요)' 순서예요.",
        "안내 방송은 '듣는 사람 부르기 → 바뀐 점 → 할 일'이에요. Attention, passengers(승객 여러분)만 들어도 듣는 사람이 누구인지 알 수 있어요.",
        "광고는 '문제나 물건 소개 → 좋은 점 → 할인과 기간' 순서예요. 숫자, 요일, % off가 답이 되는 일이 많아요.",
        "however, but, unfortunately, instead 뒤에는 중요한 내용이 와요. 바뀐 시간이나 장소가 바로 뒤에 나오니 귀를 세우세요.",
      ],
      keyPoints: ["첫 문장에서 누가, 누구에게 말하는지", "전화 메시지 끝: 해 달라는 일", "광고 끝: 할인과 기간", "but, unfortunately, instead 뒤가 중요"],
      examples: [
        { en: "Attention, passengers.", ko: "승객 여러분께 알려 드립니다." },
        { en: "The flight has been delayed by one hour.", ko: "항공편이 한 시간 늦어졌습니다." },
        { en: "Please proceed to gate twelve.", ko: "12번 탑승구로 가 주세요." },
        { en: "Thank you for calling Green Dental Clinic.", ko: "그린 치과에 전화해 주셔서 감사합니다." },
        { en: "Please call me back at your earliest convenience.", ko: "되도록 빨리 다시 전화 주세요." },
        { en: "Get twenty percent off this weekend only.", ko: "이번 주말에만 20퍼센트 할인해 드려요." },
      ],
      quiz: [
        ...about(
          { listen: "Attention, passengers. The nine thirty train to Boston has been delayed because of heavy snow. It will now leave at ten fifteen from platform four. We are sorry for the trouble." },
          [
            { q: "기차가 늦어진 까닭은?", choices: ["눈이 많이 와서", "기차가 고장 나서", "승객이 많아서"], answer: 0, explain: "because of heavy snow라고 했어요." },
            { q: "기차는 몇 시에 떠나나요?", choices: ["10시 15분", "9시 30분", "4시"], answer: 0, explain: "9시 30분은 원래 시각이고, now 뒤의 ten fifteen이 바뀐 시각이에요." },
          ],
        ),
        ...about(
          { listen: "Hello, Mr. Lee. This is Anna from City Dental Clinic. I'm calling to remind you about your appointment on Tuesday at two. If you need to change the time, please call us before Monday noon. Thank you." },
          [
            { q: "전화한 까닭은?", choices: ["예약을 알려 주려고", "돈을 내라고", "일자리를 주려고"], answer: 0, explain: "remind you about your appointment(예약을 다시 알려 드리려고)예요." },
            { q: "시간을 바꾸려면 어떻게 해야 하나요?", choices: ["월요일 정오 전에 전화한다", "화요일 2시에 찾아간다", "이메일을 보낸다"], answer: 0 },
          ],
        ),
        { q: "이 말은 무엇인가요?", listen: "Are you tired of slow internet? Switch to FastNet today and get your first month free. This offer ends on Sunday.", choices: ["광고", "일기 예보", "회의 안내"], answer: 0, explain: "first month free, This offer ends는 광고에 자주 나와요." },
      ],
    },
    {
      id: "to-5",
      title: "5강. 파트 5: 품사 자리 찾기",
      body: [
        "파트 5는 문장 하나의 빈칸을 채워요. 보기가 decide, decision, decisive, decisively처럼 생겼으면 뜻을 몰라도 '자리'만 보고 풀 수 있어요.",
        "명사 자리: 관사(a, the)나 my, their 뒤, 형용사 뒤, 전치사 뒤예요. 끝이 -tion, -ment, -ness, -ity면 대부분 명사예요. a careful decision",
        "형용사 자리: 명사 바로 앞, 또는 be동사 뒤예요. -ful, -ous, -able, -ive로 많이 끝나요. a successful project",
        "부사 자리: 동사, 형용사, 문장 전체를 꾸며요. 대부분 -ly로 끝나요. be동사와 p.p. 사이도 부사 자리예요. The work was quickly finished.",
        "순서는 이래요. 빈칸 앞뒤만 먼저 봐요 → 어떤 자리인지 정해요 → 끝 모양으로 골라요. 이런 문제를 10초 안에 풀면 파트 7에 쓸 시간이 생겨요.",
      ],
      keyPoints: ["a/the/my ___ → 명사 (-tion, -ment, -ness, -ity)", "___ 명사 → 형용사 (-ful, -ous, -able, -ive)", "be ___ p.p. → 부사 (-ly)", "빈칸 앞뒤 먼저, 뜻은 나중에"],
      examples: [
        { en: "We made a quick decision.", ko: "우리는 빠른 결정을 내렸어요." },
        { en: "The project was very successful.", ko: "그 프로젝트는 아주 성공적이었어요." },
        { en: "Please read the instructions carefully.", ko: "설명서를 주의 깊게 읽어 주세요." },
        { en: "The office was recently renovated.", ko: "사무실이 최근에 새로 고쳐졌어요." },
        { en: "Her performance was impressive.", ko: "그녀의 실적은 인상적이었어요." },
        { en: "We offer reliable service.", ko: "우리는 믿을 수 있는 서비스를 제공해요." },
      ],
      quiz: [
        { q: BLANK, passage: "The manager will announce her ___ tomorrow.", choices: ["decision", "decide", "decisive", "decisively"], answer: 0, explain: "her 뒤에는 명사가 와요. -sion으로 끝난 decision이 명사예요." },
        { q: BLANK, passage: "All packages are ___ checked before delivery.", choices: ["carefully", "careful", "care", "cared"], answer: 0, explain: "are와 checked 사이는 부사 자리예요." },
        { q: BLANK, passage: "We are looking for a ___ designer to join our team.", choices: ["creative", "create", "creatively", "creation"], answer: 0, explain: "명사 designer 앞이라 형용사예요." },
        { q: BLANK, passage: "The company has seen steady ___ in online sales.", choices: ["growth", "grow", "grown", "grew"], answer: 0, explain: "형용사 steady 뒤에는 명사 growth(성장)가 와요." },
        { q: BLANK, passage: "The new software is easy to use and highly ___.", choices: ["reliable", "rely", "reliably", "reliability"], answer: 0, explain: "is의 뒤이고 highly가 꾸미는 자리라 형용사예요." },
      ],
    },
    {
      id: "to-6",
      title: "6강. 파트 5: 동사와 이어 주는 말",
      body: [
        "보기가 같은 동사의 여러 모양이면 세 가지를 차례로 봐요. 주어가 하나인지 여럿인지(수), 하는지 되는지(태), 언제인지(시제).",
        "주어와 동사 사이에 끼어든 말에 속지 마세요. The boxes on the desk are mine. 주어는 desk가 아니라 boxes예요.",
        "빈칸 뒤에 목적어(명사)가 없으면 수동태일 때가 많아요. The report was submitted. 때를 나타내는 말도 힌트예요. since는 현재완료, last week는 과거, by next Friday는 will이나 will have p.p.",
        "보기에 because, because of, although, despite가 섞여 있으면 뒤를 봐요. 주어 + 동사가 있으면 접속사(because, although, while), 명사만 있으면 전치사(because of, despite, during)예요.",
        "짝으로 다니는 말은 통째로 외워요. both A and B, either A or B, neither A nor B, not only A but also B. 뒤쪽 짝만 보여도 답이 나와요.",
      ],
      keyPoints: ["동사 문제: 수 → 태 → 시제 순서", "뒤에 목적어가 없으면 수동태를 의심", "뒤가 주어+동사면 접속사, 명사면 전치사", "both-and · either-or · neither-nor"],
      examples: [
        { en: "The list of names is on the desk.", ko: "이름 목록이 책상 위에 있어요." },
        { en: "All orders must be paid in advance.", ko: "모든 주문은 미리 결제해야 해요." },
        { en: "Sales have increased since last year.", ko: "작년부터 판매가 늘었어요." },
        { en: "Although the price is high, it sells well.", ko: "값은 비싸지만 잘 팔려요." },
        { en: "Despite the high price, it sells well.", ko: "비싼 값에도 잘 팔려요." },
        { en: "You can pay either by card or in cash.", ko: "카드나 현금으로 낼 수 있어요." },
      ],
      quiz: [
        { q: BLANK, passage: "The instructions on the back of the box ___ easy to follow.", choices: ["are", "is", "was", "has"], answer: 0, explain: "주어는 instructions(여럿)예요. box에 속지 마세요." },
        { q: BLANK, passage: "The annual report ___ last Friday.", choices: ["was published", "published", "publishes", "is publishing"], answer: 0, explain: "뒤에 목적어가 없고 보고서는 '발표된' 쪽이라 수동태예요." },
        { q: BLANK, passage: "___ the bad weather, the event was a success.", choices: ["Despite", "Although", "Because", "While"], answer: 0, explain: "뒤에 명사만 있어서 전치사 Despite예요." },
        { q: BLANK, passage: "Neither the manager ___ the staff knew about the change.", choices: ["nor", "or", "and", "but"], answer: 0, explain: "neither A nor B가 짝이에요." },
        { q: BLANK, passage: "Ms. Choi ___ at this company since 2018.", choices: ["has worked", "works", "worked", "will work"], answer: 0, explain: "since가 있어서 현재완료예요." },
      ],
    },
    {
      id: "to-7",
      title: "7강. 파트 6: 글 속 빈칸",
      body: [
        "파트 6은 이메일이나 안내문 하나에 빈칸이 네 개 있어요. 세 개쯤은 파트 5처럼 풀지만, 앞뒤 문장을 봐야 풀리는 문제가 섞여 있어요.",
        "시제 문제는 글 전체의 때를 봐요. 앞으로 열릴 행사 안내라면 will이 어울리고, 이미 끝난 행사에 고맙다는 글이라면 과거가 어울려요.",
        "이어 주는 부사도 자주 나와요. However(하지만), Therefore(그러므로), In addition(게다가), Otherwise(그렇지 않으면). 앞 문장과 뒤 문장의 사이가 반대인지, 결과인지, 덧붙임인지 정해요.",
        "대명사 문제는 앞 문장에서 누구를 가리키는지 찾아요. 여럿이면 they/them, 하나면 it이에요.",
        "알맞은 문장을 넣는 문제가 하나씩 나와요. 앞 문장의 말을 받는 this, these, also, the 같은 말이 힌트예요. 어려우면 다른 빈칸을 먼저 채우고 돌아오세요.",
      ],
      keyPoints: ["빈칸 문장만 보지 말고 앞뒤 문장까지", "However(반대) · Therefore(결과) · In addition(덧붙임)", "Otherwise = 그렇지 않으면", "문장 넣기는 맨 나중에"],
      examples: [
        { en: "The store is small. However, it has everything.", ko: "가게는 작아요. 하지만 없는 게 없어요." },
        { en: "The road is closed. Therefore, please use Main Street.", ko: "길이 막혔어요. 그러니 메인가를 이용해 주세요." },
        { en: "Breakfast is free. In addition, we offer free parking.", ko: "아침 식사는 무료예요. 게다가 주차도 무료예요." },
        { en: "Please reply by Friday. Otherwise, your seat will be canceled.", ko: "금요일까지 답해 주세요. 그렇지 않으면 자리가 취소돼요." },
        { en: "We apologize for any inconvenience.", ko: "불편을 드려 죄송합니다." },
        { en: "Please find the attached file.", ko: "첨부한 파일을 확인해 주세요." },
      ],
      quiz: [
        ...about(
          {
            passage:
              "To: All staff\nSubject: Parking area\n\nThe parking area behind the building [1] next Monday for repairs. The work will take three days. [2], please use the public parking area on Oak Street during this time. [3]",
          },
          [
            { q: "[1]에 알맞은 말은?", choices: ["will be closed", "was closed", "closed", "has closed"], answer: 0, explain: "next Monday라서 미래이고, 주차장은 '닫히는' 쪽이에요." },
            { q: "[2]에 알맞은 말은?", choices: ["Therefore", "However", "Otherwise", "For example"], answer: 0, explain: "닫히니까 '그러므로' 다른 곳을 쓰라는 결과예요." },
            { q: "[3]에 알맞은 문장은?", choices: ["We are sorry for the inconvenience.", "Thank you for buying our product.", "The movie starts at seven.", "Your order has been shipped."], answer: 0, explain: "불편을 주는 안내 끝에는 사과 인사가 어울려요." },
          ],
        ),
        { q: BLANK, passage: "Our hotel is close to the airport. ___, it offers a free shuttle bus.", choices: ["In addition", "Instead", "Otherwise", "However"], answer: 0, explain: "좋은 점에 좋은 점을 덧붙였어요." },
        { q: BLANK, passage: "We received your two reports. We will read ___ this week.", choices: ["them", "it", "him", "us"], answer: 0, explain: "two reports(여럿)를 가리켜서 them이에요." },
      ],
    },
    {
      id: "to-8",
      title: "8강. 파트 7: 지문 읽기",
      body: [
        "파트 7은 글을 읽고 문제를 풀어요. 이메일, 광고, 공지, 문자 대화, 기사, 표가 나오고, 뒤쪽에는 글 두세 개를 함께 보는 문제가 있어요. 54문제라 시간이 가장 많이 들어요.",
        "글보다 문제를 먼저 읽어요. '왜 썼나'는 첫 부분, '무엇을 해 달라고 하나'는 끝부분, 날짜나 값은 그 숫자가 있는 줄을 찾으면 돼요.",
        "NOT 문제(~가 아닌 것은?)는 보기를 하나씩 글에서 찾아 지워요. 끝까지 찾지 못한 것이 답이에요.",
        "짐작 문제(What is suggested ~?)도 글에 근거가 있어야 해요. '그럴 것 같은데'는 답이 아니에요. 어느 문장 때문인지 짚을 수 있어야 해요.",
        "시간은 이렇게 나누어 보세요. 읽기 75분 중 파트 5와 6에 20분쯤, 파트 7에 55분쯤. 한 문제에서 막히면 표시해 두고 넘어가요. 틀려도 점수가 깎이지 않으니 빈칸 없이 모두 표시하세요.",
      ],
      keyPoints: ["문제 먼저, 글은 나중에", "목적은 처음, 부탁은 끝", "NOT 문제는 하나씩 지우기", "파트 5·6 약 20분, 파트 7 약 55분"],
      examples: [
        { en: "I am writing to ask about your classes.", ko: "수업에 대해 여쭤보려고 씁니다." },
        { en: "The purpose of this email is to confirm your order.", ko: "이 이메일은 주문을 확인해 드리기 위한 것입니다." },
        { en: "Tickets are available at the front desk.", ko: "표는 안내 데스크에서 살 수 있습니다." },
        { en: "This coupon is valid until June 30.", ko: "이 쿠폰은 6월 30일까지 쓸 수 있습니다." },
        { en: "Please bring a photo ID.", ko: "사진이 있는 신분증을 가져오세요." },
        { en: "Children under five enter free of charge.", ko: "다섯 살 미만 어린이는 무료로 들어갑니다." },
      ],
      quiz: [
        ...about(
          {
            passage:
              "GRAND OPENING: Sunny Bakery\n\nJoin us on Saturday, April 4, from 9 A.M. to 6 P.M.\n- The first 50 customers will get a free coffee.\n- All cakes are 20% off on opening day.\n- Baking classes will start in May. Sign up at the counter.\n\nWe are on River Road, across from the library.",
          },
          [
            { q: "이 글은 왜 썼나요?", choices: ["새 가게를 알리려고", "일할 사람을 찾으려고", "문을 닫는다고 알리려고", "도서관을 소개하려고"], answer: 0, explain: "GRAND OPENING(개업)이 제목이에요." },
            { q: "공짜 커피는 누가 받나요?", choices: ["먼저 온 50명", "케이크를 산 사람", "수업을 듣는 사람", "도서관 직원"], answer: 0, explain: "The first 50 customers를 바꿔 말했어요." },
            { q: "글에 나오지 않은 것은?", choices: ["커피의 가격", "가게의 위치", "여는 날의 시간", "수업이 시작되는 달"], answer: 0, explain: "위치, 시간, 5월 수업은 있지만 커피값은 없어요." },
          ],
        ),
        ...about(
          {
            passage:
              "From: Mark Jones\nTo: Emily Stone\nSubject: Friday's meeting\n\nHi Emily,\n\nI have to visit a client on Friday morning, so I can't come to our 10 A.M. meeting. Could we meet at 3 P.M. instead? Please let me know by Thursday.\n\nThanks,\nMark",
          },
          [
            { q: "마크는 왜 이메일을 썼나요?", choices: ["회의 시간을 바꾸려고", "손님을 소개하려고", "회의 장소를 물으려고", "휴가를 내려고"], answer: 0, explain: "Could we meet at 3 P.M. instead?가 부탁이에요." },
            { q: "에밀리는 언제까지 답해야 하나요?", choices: ["목요일", "금요일 오전 10시", "금요일 오후 3시", "토요일"], answer: 0, explain: "Please let me know by Thursday." },
          ],
        ),
      ],
    },
    {
      id: "to-9",
      title: "9강. 꼭 나오는 업무 단어",
      body: [
        "토익에는 회사와 생활에서 쓰는 단어가 되풀이해서 나와요. 장면별로 묶어 외우면 듣기와 읽기에 모두 도움이 돼요.",
        "사람과 일: applicant(지원자), employee(직원), colleague(동료), supervisor(상사), hire(뽑다), promote(승진시키다), be in charge of(~를 맡다).",
        "사고팔기: purchase(구입하다), invoice(청구서), refund(환불), warranty(품질 보증), in stock(재고가 있는), out of stock(재고가 없는), ship(보내다).",
        "일정과 회의: deadline(마감), postpone(미루다), attend(참석하다), agenda(회의 안건), confirm(확인하다), available(시간이 되는, 이용할 수 있는).",
        "함께 다니는 짝으로 외우세요. meet a deadline(마감을 지키다), place an order(주문하다), make a reservation(예약하다), attend a meeting(회의에 참석하다). attend 뒤에는 to를 쓰지 않아요.",
      ],
      keyPoints: ["purchase = buy · postpone = delay", "available = 시간이 되는, 쓸 수 있는", "meet a deadline · place an order", "attend a meeting (to 없이)"],
      examples: [
        { en: "She is in charge of hiring.", ko: "그녀는 채용을 맡고 있어요." },
        { en: "The item is currently out of stock.", ko: "그 물건은 지금 재고가 없어요." },
        { en: "We have to meet the deadline.", ko: "우리는 마감을 지켜야 해요." },
        { en: "The meeting was postponed until next week.", ko: "회의가 다음 주로 미뤄졌어요." },
        { en: "I'd like to place an order.", ko: "주문하고 싶어요." },
        { en: "Are you available on Wednesday?", ko: "수요일에 시간 되세요?" },
        { en: "All employees must attend the training.", ko: "모든 직원은 교육에 참석해야 해요." },
        { en: "This laptop comes with a two-year warranty.", ko: "이 노트북은 2년 보증이 돼요." },
      ],
      quiz: [
        { q: "'postpone'의 뜻은?", choices: ["미루다", "취소하다", "앞당기다", "시작하다"], answer: 0 },
        { q: BLANK, passage: "Customers must show a receipt to get a ___.", choices: ["refund", "agenda", "deadline", "colleague"], answer: 0, explain: "영수증을 보여 주고 받는 것은 환불이에요." },
        { q: BLANK, passage: "More than thirty people will ___ the seminar.", choices: ["attend", "attend to", "participate", "go"], answer: 0, explain: "attend는 to 없이 바로 목적어가 와요. participate는 in이, go는 to가 필요해요." },
        { q: "'purchase'와 뜻이 가장 가까운 말은?", choices: ["buy", "sell", "borrow", "return"], answer: 0 },
        { q: "빈칸: I'm sorry, but the size you want is ___.", choices: ["out of stock", "in charge", "on time", "in advance"], answer: 0 },
      ],
    },
  ],
  finalExam: [
    { q: SCENE, listen: "A man is loading boxes into a truck.", choices: ["📦 남자가 상자를 트럭에 싣는 사진", "🚚 남자가 트럭을 운전하는 사진", "🗃️ 상자가 선반에 놓인 사진"], answer: 0 },
    { q: SCENE, listen: "Some cars are parked along the street.", choices: ["🚗 길가에 차들이 서 있는 사진", "🏁 차들이 달리는 사진", "🔧 차를 고치는 사진"], answer: 0 },
    { q: REPLY, listen: "How long is the training session?", choices: ["About two hours.", "In the main hall.", "Yes, it's long enough."], answer: 0 },
    { q: REPLY, listen: "Would you like to pay by cash or card?", choices: ["By card, please.", "Yes, I would.", "It's in my car."], answer: 0, explain: "둘 중 고르는 질문이에요. car는 card와 비슷한 소리 함정이에요." },
    { q: REPLY, listen: "Where did you put the sales report?", choices: ["It's on your desk.", "Yesterday morning.", "Because it was late."], answer: 0 },
    { q: REPLY, listen: "Could you help me move this table?", choices: ["Sure, just a second.", "It's a nice movie.", "For four people."], answer: 0 },
    { q: REPLY, listen: "Who has the key to the meeting room?", choices: ["Check with the front desk.", "At two thirty.", "No, it isn't locked."], answer: 0 },
    ...about({ listen: "W: Good morning. I have a reservation under the name Brown.\nM: Welcome, Ms. Brown. Your room isn't ready yet. It will be about thirty minutes.\nW: That's fine. Can I leave my bags here?\nM: Of course. And you can enjoy free coffee in the lobby." }, [
      { q: "대화하는 곳은 어디일까요?", choices: ["호텔", "식당", "은행"], answer: 0 },
      { q: "여자가 부탁한 것은?", choices: ["가방을 맡기는 것", "방을 바꾸는 것", "택시를 부르는 것"], answer: 0 },
    ]),
    ...about({ listen: "Good evening, shoppers. Our store will close in fifteen minutes. Please bring your items to the front counter. Tomorrow, we will open one hour later than usual, at eleven, because of a staff meeting." }, [
      { q: "듣는 사람은 누구인가요?", choices: ["가게 손님", "비행기 승객", "학교 학생"], answer: 0 },
      { q: "내일 가게는 몇 시에 여나요?", choices: ["11시", "10시", "9시"], answer: 0, explain: "평소보다 한 시간 늦은 11시예요." },
    ]),
    { q: BLANK, passage: "Mr. Han gave a very ___ speech at the conference.", choices: ["impressive", "impress", "impression", "impressively"], answer: 0 },
    { q: BLANK, passage: "The sales team worked ___ to finish the project on time.", choices: ["efficiently", "efficient", "efficiency", "more efficient"], answer: 0, explain: "동사 worked를 꾸미는 부사 자리예요." },
    { q: BLANK, passage: "Please send your ___ by the end of the month.", choices: ["application", "apply", "applied", "applicable"], answer: 0 },
    { q: BLANK, passage: "The price of the tickets ___ lunch and a guidebook.", choices: ["includes", "include", "are including", "have included"], answer: 0, explain: "주어는 price(하나)예요." },
    { q: BLANK, passage: "Your order ___ within three days.", choices: ["will be delivered", "will deliver", "delivers", "is delivering"], answer: 0 },
    { q: BLANK, passage: "___ the elevator is being repaired, please use the stairs.", choices: ["While", "During", "Despite", "Because of"], answer: 0, explain: "뒤에 주어 + 동사가 있어서 접속사예요." },
    { q: BLANK, passage: "The hotel offers both a swimming pool ___ a gym.", choices: ["and", "or", "nor", "but"], answer: 0 },
    { q: BLANK, passage: "Please confirm your seat today. ___, it will be given to another guest.", choices: ["Otherwise", "In addition", "For example", "Similarly"], answer: 0 },
    { q: BLANK, passage: "The tickets were expensive. ___, the concert was worth it.", choices: ["However", "Therefore", "Otherwise", "For example"], answer: 0 },
    ...about({ passage: "NOTICE: Fitness Center Hours\n\nFrom July 1, the fitness center will open at 6 A.M. instead of 7 A.M. on weekdays. Weekend hours will stay the same (9 A.M. to 5 P.M.).\nThe swimming pool will be closed from July 10 to 14 for cleaning.\nQuestions? Email help@fitcenter.example." }, [
      { q: "7월 1일부터 무엇이 바뀌나요?", choices: ["평일에 여는 시간", "주말에 여는 시간", "회원 요금", "센터의 위치"], answer: 0 },
      { q: "수영장은 왜 닫나요?", choices: ["청소하려고", "휴가라서", "대회가 있어서", "새로 지으려고"], answer: 0 },
    ]),
    ...about({ passage: "Mina (2:05 P.M.): Hi, Paul. Are you still at the office supply store?\nPaul (2:06 P.M.): Yes, I'm in line to pay. Do we need anything else?\nMina (2:07 P.M.): Could you get two more boxes of paper?\nPaul (2:08 P.M.): No problem. I'll be back by three." }, [
      { q: "미나가 부탁한 것은?", choices: ["종이를 더 사 오기", "일찍 돌아오기", "프린터 고치기", "돈을 돌려받기"], answer: 0 },
      { q: "폴이 'No problem'이라고 한 뜻은?", choices: ["부탁을 들어주겠다", "물건에 문제가 없다", "돈이 충분하다", "줄이 짧다"], answer: 0 },
    ]),
    { q: "'deadline'의 뜻은?", choices: ["마감", "회의 안건", "청구서", "재고"], answer: 0 },
    { q: BLANK, passage: "Ms. Lee is in ___ of the marketing team.", choices: ["charge", "stock", "order", "place"], answer: 0 },
  ],
};
