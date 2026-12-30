import { spots } from "./types";

export const EUROPE = spots("europe", [
  [
    "pisa", "피사의 사탑", "이탈리아 피사", "🇮🇹", "🗼",
    ["땅이 물러서 지을 때부터 기울기 시작한 종탑이에요.", "약 4도 기울어져 있어요."],
    [["Let's take a photo pushing the tower!", "탑을 미는 사진 찍어요!"], ["Why is it leaning?", "왜 기울어졌어요?"]],
  ],
  [
    "sagrada", "사그라다 파밀리아", "스페인 바르셀로나", "🇪🇸", "⛪",
    ["가우디가 설계해 1882년부터 지금도 짓고 있는 성당이에요.", "완성되면 세계에서 가장 높은 성당이 돼요."],
    [["When will it be finished?", "언제 완성돼요?"], ["The towers look like sandcastles.", "탑들이 모래성처럼 보여요."]],
  ],
  [
    "neuschwanstein", "노이슈반슈타인성", "독일 바이에른", "🇩🇪", "🏰",
    ["동화 속 성처럼 생긴 19세기의 성이에요.", "디즈니 성의 모델이 되었다고 해요."],
    [["It looks like a fairy-tale castle.", "동화 속 성 같아요."], ["How long is the walk up the hill?", "언덕까지 걸어서 얼마나 걸려요?"]],
  ],
  [
    "brandenburg", "브란덴부르크 문", "독일 베를린", "🇩🇪", "🏛️",
    ["독일 통일의 상징인 개선문이에요.", "꼭대기에 말 4마리가 끄는 마차 조각상이 있어요."],
    [["The wall was near this gate.", "베를린 장벽이 이 문 근처에 있었어요."], ["Let's meet in front of the gate.", "문 앞에서 만나요."]],
  ],
  [
    "arc", "개선문", "프랑스 파리", "🇫🇷", "🏛️",
    ["나폴레옹이 승리를 기념하려고 세운 문이에요.", "12개의 큰길이 이곳에서 별 모양으로 뻗어 나가요."],
    [["Twelve avenues meet here.", "12개의 길이 여기서 만나요."], ["Can we go up to the roof?", "옥상에 올라갈 수 있어요?"]],
  ],
  [
    "louvre", "루브르 박물관", "프랑스 파리", "🇫🇷", "🖼️",
    ["모나리자가 있는 세계에서 가장 큰 미술관이에요.", "입구는 유리 피라미드예요."],
    [["Where is the Mona Lisa?", "모나리자는 어디 있어요?"], ["Can I take photos inside?", "안에서 사진 찍어도 돼요?"]],
  ],
  [
    "notredame", "노트르담 대성당", "프랑스 파리", "🇫🇷", "⛪",
    ["850년 넘은 고딕 양식의 대성당이에요.", "2019년 불이 났지만 다시 지어 2024년에 문을 열었어요."],
    [["The rose window is beautiful.", "장미창이 아름다워요."], ["Can we climb the towers?", "탑에 올라갈 수 있어요?"]],
  ],
  [
    "montsaintmichel", "몽생미셸", "프랑스 노르망디", "🇫🇷", "🏰",
    ["밀물 때면 바다에 둘러싸이는 섬 위의 수도원이에요.", "꼭대기에 금빛 미카엘 천사상이 있어요."],
    [["The tide comes in very fast here.", "여기는 밀물이 아주 빨리 들어와요."], ["What time is high tide?", "만조는 몇 시예요?"]],
  ],
  [
    "towerbridge", "타워 브리지", "영국 런던", "🇬🇧", "🌉",
    ["큰 배가 지나가면 다리가 위로 열려요.", "1894년에 완공되었어요."],
    [["The bridge is opening!", "다리가 열리고 있어요!"], ["Let's walk across the glass floor.", "유리 바닥을 걸어서 건너요."]],
  ],
  [
    "stonehenge", "스톤헨지", "영국 솔즈베리", "🇬🇧", "🪨",
    ["약 5,000년 전에 세운 거대한 돌 유적이에요.", "누가, 왜 세웠는지 아직 수수께끼예요."],
    [["Nobody knows exactly why it was built.", "왜 세워졌는지 아무도 정확히 몰라요."], ["These stones are so heavy!", "이 돌들 정말 무거워요!"]],
  ],
  [
    "londoneye", "런던 아이", "영국 런던", "🇬🇧", "🎡",
    ["템스강 옆에 있는 높이 135m의 대관람차예요.", "한 바퀴 도는 데 30분쯤 걸려요."],
    [["How long does one ride take?", "한 바퀴 타는 데 얼마나 걸려요?"], ["We can see Big Ben from the top.", "꼭대기에서 빅벤이 보여요."]],
  ],
  [
    "parthenon", "파르테논 신전", "그리스 아테네", "🇬🇷", "🏛️",
    ["2,400여 년 전 아테나 여신에게 바친 신전이에요.", "아크로폴리스 언덕 위에 있어요."],
    [["This temple is very old.", "이 신전은 아주 오래됐어요."], ["Who was Athena?", "아테나는 누구예요?"]],
  ],
  [
    "santorini", "산토리니", "그리스 산토리니", "🇬🇷", "🏝️",
    ["하얀 집과 파란 지붕이 바다 절벽 위에 모여 있어요.", "노을이 아름답기로 유명해요."],
    [["The sunset here is famous.", "여기 노을이 유명해요."], ["Everything is blue and white.", "모든 게 파랗고 하얘요."]],
  ],
  [
    "stbasil", "성 바실리 대성당", "러시아 모스크바", "🇷🇺", "⛪",
    ["양파 모양 지붕 9개가 알록달록한 성당이에요.", "모스크바 붉은 광장에 있어요."],
    [["The domes look like ice cream!", "지붕이 아이스크림 같아요!"], ["It's very cold in winter here.", "여기는 겨울에 아주 추워요."]],
  ],
  [
    "hagiasophia", "아야 소피아", "튀르키예 이스탄불", "🇹🇷", "🕌",
    ["1,500년 전에 지은 거대한 돔 건물이에요.", "성당이었다가 모스크가 되었어요."],
    [["The dome is so big!", "돔이 정말 커요!"], ["Can I visit after the prayer time?", "기도 시간이 끝나면 들어갈 수 있어요?"]],
  ],
  [
    "atomium", "아토미움", "벨기에 브뤼셀", "🇧🇪", "⚛️",
    ["철 결정 구조를 1,650억 배 확대한 모양이에요.", "1958년 세계박람회 때 만들어졌어요."],
    [["It looks like a giant molecule.", "거대한 분자처럼 생겼어요."], ["Is there a restaurant at the top?", "꼭대기에 식당이 있어요?"]],
  ],
  [
    "kinderdijk", "킨더다이크 풍차 마을", "네덜란드 킨더다이크", "🇳🇱", "🌬️",
    ["18세기 풍차 19개가 물을 퍼내며 땅을 지켰어요.", "네덜란드는 땅의 4분의 1이 바다보다 낮아요."],
    [["How do windmills work?", "풍차는 어떻게 움직여요?"], ["Let's rent bikes and ride along the canal.", "자전거 빌려서 운하를 따라 달려요."]],
  ],
  [
    "trevi", "트레비 분수", "이탈리아 로마", "🇮🇹", "⛲",
    ["뒤돌아 동전을 던지면 로마에 다시 온다는 전설이 있어요.", "하루에 동전이 수백만 원어치 모여요."],
    [["Let's throw a coin over our shoulder.", "어깨 너머로 동전을 던져요."], ["Make a wish!", "소원을 빌어요!"]],
  ],
  [
    "stpeters", "성 베드로 대성당", "바티칸 시국", "🇻🇦", "⛪",
    ["세계에서 가장 작은 나라 바티칸에 있는 큰 성당이에요.", "미켈란젤로가 돔을 설계했어요."],
    [["This is the smallest country in the world.", "여기가 세계에서 가장 작은 나라예요."], ["Can we climb up the dome?", "돔에 올라갈 수 있어요?"]],
  ],
  [
    "rialto", "리알토 다리와 운하", "이탈리아 베네치아", "🇮🇹", "🛶",
    ["물 위의 도시 베네치아에서 가장 오래된 다리예요.", "도시에서는 배가 버스와 택시 역할을 해요."],
    [["How much is a gondola ride?", "곤돌라 타는 데 얼마예요?"], ["The city is built on water.", "도시가 물 위에 지어졌어요."]],
  ],
  [
    "cologne", "쾰른 대성당", "독일 쾰른", "🇩🇪", "⛪",
    ["두 개의 뾰족탑이 157m나 되는 고딕 성당이에요.", "짓는 데 600년 넘게 걸렸어요."],
    [["It took over 600 years to build.", "짓는 데 600년 넘게 걸렸어요."], ["The towers are so tall!", "탑이 정말 높아요!"]],
  ],
  [
    "edinburgh", "에든버러성", "영국 스코틀랜드", "🏴", "🏰",
    ["죽은 화산 위 바위 언덕에 세운 성이에요.", "매일 오후 1시에 대포를 쏴요."],
    [["Why do they fire a cannon at one o'clock?", "왜 1시에 대포를 쏴요?"], ["Can I hear the bagpipes?", "백파이프 소리를 들을 수 있어요?"]],
  ],
  [
    "matterhorn", "마터호른", "스위스·이탈리아 국경", "🇨🇭", "🏔️",
    ["뾰족한 피라미드 모양으로 유명한 알프스의 산이에요.", "높이는 4,478m예요."],
    [["Let's take the train up the mountain.", "기차 타고 산에 올라가요."], ["The air is so fresh here.", "여기 공기가 정말 맑아요."]],
  ],
  [
    "alhambra", "알함브라 궁전", "스페인 그라나다", "🇪🇸", "🕌",
    ["무어인 왕들이 지은 붉은 성채 궁전이에요.", "벽과 천장의 정교한 무늬가 유명해요."],
    [["Look at the patterns on the walls.", "벽의 무늬를 보세요."], ["The fountain sounds so calm.", "분수 소리가 정말 차분해요."]],
  ],
  [
    "belem", "벨렝탑", "포르투갈 리스본", "🇵🇹", "🏰",
    ["대항해 시대에 배들이 출발하던 강가의 탑이에요.", "16세기에 지었어요."],
    [["Sailors started their journeys from here.", "선원들이 여기서 여행을 시작했어요."], ["Where can I try a custard tart?", "에그타르트는 어디서 먹어 볼 수 있어요?"]],
  ],
  [
    "hallgrimskirkja", "할그림스키르캬 교회", "아이슬란드 레이캬비크", "🇮🇸", "⛪",
    ["주상절리 현무암 기둥을 닮은 계단 모양 교회예요.", "레이캬비크에서 가장 높은 건물 중 하나예요."],
    [["Can we see the northern lights tonight?", "오늘 밤 오로라를 볼 수 있어요?"], ["The church looks like a rocket.", "교회가 로켓처럼 생겼어요."]],
  ],
]);
