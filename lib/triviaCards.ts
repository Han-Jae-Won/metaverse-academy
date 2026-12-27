import { shuffle } from "./cookRecipes";

/**
 * General knowledge: 72 questions in six fields and 24 rumours to check. No React and no stores, so `npm test` can check it.
 * Every question is a card in the learner's notebook. To add one, add a line to its field; ids are saved, so never rename one.
 * Only facts that stay true are used here: no prices, records or office holders. History, sums, money and kitchen safety have halls of their own.
 */
export type FieldId = "world" | "body" | "nature" | "words" | "culture" | "life" | "rumor";
export const FIELDS: { id: FieldId; emoji: string; name: string; line: string }[] = [
  { id: "world", emoji: "🌏", name: "세계와 지리", line: "나라, 바다, 산, 계절" },
  { id: "body", emoji: "🫀", name: "우리 몸", line: "뼈, 피, 딸꾹질의 비밀" },
  { id: "nature", emoji: "🌈", name: "자연과 우주", line: "동물, 날씨, 달과 별" },
  { id: "words", emoji: "✏️", name: "말과 글", line: "헷갈리는 맞춤법과 속담" },
  { id: "culture", emoji: "🎻", name: "예술과 스포츠", line: "그림, 음악, 경기 규칙" },
  { id: "life", emoji: "🧯", name: "생활과 안전", line: "꼭 알아 둘 번호와 대처법" },
  { id: "rumor", emoji: "🕵️", name: "소문 확인소", line: "다들 믿는 이야기, 진짜일까?" },
];
export const fieldOf = (id: FieldId) => FIELDS.find((f) => f.id === id)!;

/** `options[0]` is the right one; the window shuffles them. */
export type Card = { id: string; field: FieldId; emoji: string; q: string; options: string[]; why: string; en: string; ko: string };

type Row = [id: string, emoji: string, q: string, options: [string, string, string], why: string, en: string, ko: string];
const cards = (field: FieldId, rows: Row[]): Card[] => rows.map(([id, emoji, q, options, why, en, ko]) => ({ id: `${field}-${id}`, field, emoji, q, options, why, en, ko }));

export const REAL = "진짜예요";
export const FAKE = "헛소문이에요";
type Rumor = [id: string, emoji: string, claim: string, real: boolean, why: string, en: string, ko: string];
const rumors = (rows: Rumor[]): Card[] =>
  rows.map(([id, emoji, claim, real, why, en, ko]) => ({ id: `rumor-${id}`, field: "rumor", emoji, q: `“${claim}”`, options: real ? [REAL, FAKE] : [FAKE, REAL], why, en, ko }));

export const CARDS: Card[] = [
  ...cards("world", [
    ["pacific", "🌊", "세계에서 가장 넓은 바다는?", ["태평양", "대서양", "인도양"], "태평양은 지구의 모든 땅을 합친 것보다도 넓어요.", "The Pacific is the largest ocean.", "태평양은 가장 큰 바다예요."],
    ["russia", "🗺️", "땅이 가장 넓은 나라는?", ["러시아", "캐나다", "중국"], "러시아는 동서로 아주 길어서 한 나라 안에 시간대가 11개나 있어요.", "Russia is the largest country.", "러시아는 가장 큰 나라예요."],
    ["canberra", "🦘", "오스트레일리아(호주)의 수도는?", ["캔버라", "시드니", "멜버른"], "시드니와 멜버른이 서로 수도가 되려고 해서, 그 사이에 캔버라를 새로 지었어요.", "Canberra is the capital of Australia.", "캔버라는 호주의 수도예요."],
    ["vatican", "⛪", "세계에서 가장 작은 나라는?", ["바티칸 시국", "모나코", "싱가포르"], "바티칸은 0.5㎢도 안 되고, 이탈리아 로마 안에 있어요. 큰 공원 하나만 한 나라예요.", "Vatican City is inside Rome.", "바티칸 시국은 로마 안에 있어요."],
    ["equator", "☀️", "적도 가까운 곳이 더운 까닭은?", ["햇빛이 똑바로 내리쬐어서", "태양에 훨씬 가까워서", "바람이 불지 않아서"], "햇빛이 비스듬히 오면 넓게 퍼져 약해지고, 똑바로 오면 좁은 곳에 모여 뜨거워요.", "It is hot near the equator.", "적도 근처는 더워요."],
    ["dokdo", "🏝️", "우리나라 땅에서 가장 동쪽에 있는 섬은?", ["독도", "울릉도", "마라도"], "독도는 울릉도에서 동남쪽으로 87.4km 떨어져 있어요. 마라도는 가장 남쪽 섬이에요.", "Dokdo is in the East Sea.", "독도는 동해에 있어요."],
    ["sahara", "🏜️", "세계에서 가장 넓은 더운 사막은?", ["사하라 사막", "고비 사막", "아타카마 사막"], "사막은 비나 눈이 아주 적은 곳이에요. 추운 곳까지 치면 남극이 더 넓은 사막이에요.", "A desert gets very little rain.", "사막에는 비가 아주 적게 와요."],
    ["himalaya", "🏔️", "에베레스트산이 있는 산맥은?", ["히말라야산맥", "안데스산맥", "알프스산맥"], "히말라야는 땅덩어리 둘이 부딪쳐 솟은 산맥이고, 지금도 조금씩 움직이고 있어요.", "Everest is the highest mountain.", "에베레스트는 가장 높은 산이에요."],
    ["brazil", "🦜", "남아메리카에서 포르투갈어를 쓰는 나라는?", ["브라질", "아르헨티나", "페루"], "예전에 포르투갈이 다스렸기 때문이에요. 이웃 나라들은 거의 스페인어를 써요.", "People in Brazil speak Portuguese.", "브라질 사람들은 포르투갈어를 써요."],
    ["newyork", "🕛", "서울이 낮 12시일 때 미국 뉴욕은?", ["전날 밤", "같은 날 낮 12시", "다음 날 아침"], "지구가 돌면서 해를 서울이 먼저 만나요. 뉴욕은 13시간(겨울에는 14시간) 늦어요.", "It is night in New York.", "뉴욕은 밤이에요."],
    ["season", "🎅", "우리나라가 겨울일 때 호주는 어떤 계절일까요?", ["여름", "겨울", "가을"], "지구가 기울어진 채 태양을 돌아서 북쪽과 남쪽의 계절이 반대예요. 호주의 크리스마스는 한여름이에요.", "It is summer in Australia now.", "호주는 지금 여름이에요."],
    ["panama", "🚢", "파나마 운하가 잇는 두 바다는?", ["태평양과 대서양", "지중해와 홍해", "인도양과 태평양"], "운하 덕분에 배가 남아메리카 끝까지 돌아가지 않아도 돼요. 지중해와 홍해를 잇는 것은 수에즈 운하예요.", "Ships use the canal.", "배들이 운하를 이용해요."],
  ]),
  ...cards("body", [
    ["skin", "🖐️", "우리 몸에서 가장 무거운 기관은?", ["피부", "간", "심장"], "피부도 기관이에요. 물기를 지키고 세균을 막고 땀으로 몸을 식혀요.", "Your skin protects you.", "피부는 당신을 지켜 줘요."],
    ["femur", "🦴", "우리 몸에서 가장 긴 뼈는 어디 있을까요?", ["허벅지", "종아리", "팔"], "넓적다리뼈예요. 몸무게를 버텨야 해서 아주 튼튼해요.", "This is the longest bone.", "이것이 가장 긴 뼈예요."],
    ["stirrup", "👂", "우리 몸에서 가장 작은 뼈는 어디 있을까요?", ["귀 속", "새끼손가락", "코"], "귀 속의 등자뼈는 쌀알보다 작아요. 소리의 떨림을 안쪽으로 전해 줘요.", "There are tiny bones in your ear.", "귀 속에는 아주 작은 뼈들이 있어요."],
    ["baby", "👶", "갓난아기와 어른 중 뼈가 더 많은 쪽은?", ["갓난아기", "어른", "똑같아요"], "아기 뼈는 270~300개쯤인데, 자라면서 서로 붙어 어른은 206개가 돼요.", "Babies have more bones than adults.", "아기는 어른보다 뼈가 많아요."],
    ["blood", "🩸", "피가 빨간 까닭은?", ["철이 든 헤모글로빈 때문에", "빨간 음식을 먹어서", "몸속이 뜨거워서"], "적혈구 속 헤모글로빈이 산소를 나르는데, 여기에 철이 들어 있어서 빨갛게 보여요.", "Blood carries oxygen.", "피는 산소를 날라요."],
    ["goose", "🥶", "추울 때 소름이 돋는 까닭은?", ["털을 세우는 작은 근육이 오그라들어서", "피부가 얼어서", "피가 멈춰서"], "털이 많은 동물은 털을 세워 따뜻한 공기를 가둬요. 사람에게도 그 반응이 남아 있어요.", "I have goose bumps.", "소름이 돋았어요."],
    ["hiccup", "😮", "딸꾹질은 왜 날까요?", ["가로막이 갑자기 오그라들어서", "심장이 빨리 뛰어서", "이가 흔들려서"], "가슴과 배 사이의 가로막이 갑자기 움직이면 숨이 확 들어오며 '딸꾹' 소리가 나요.", "I have the hiccups.", "딸꾹질이 나요."],
    ["lung", "🫁", "왼쪽 폐가 오른쪽 폐보다 조금 작은 까닭은?", ["심장이 들어갈 자리가 필요해서", "왼손을 덜 써서", "밥을 왼쪽으로 삼켜서"], "심장이 가슴 가운데에서 왼쪽으로 치우쳐 있어서 왼쪽 폐가 자리를 내줘요.", "Take a deep breath.", "숨을 깊이 들이쉬어요."],
    ["finger", "🔎", "일란성 쌍둥이의 지문은?", ["서로 달라요", "똑같아요", "왼손만 같아요"], "지문은 엄마 배 속에서 손가락이 자랄 때의 작은 차이로 생겨서 쌍둥이도 달라요.", "Everyone has different fingerprints.", "사람마다 지문이 달라요."],
    ["vitamin", "🌞", "햇볕을 쬐면 피부에서 만들어지는 비타민은?", ["비타민 D", "비타민 C", "비타민 A"], "비타민 D는 뼈가 칼슘을 쓰게 도와요. 오래 있을 때는 피부가 타지 않게 가려 주세요.", "Sunlight helps you make vitamin D.", "햇빛은 비타민 D를 만들게 도와줘요."],
    ["teeth", "🦷", "사랑니를 뺀 어른의 이는 모두 몇 개일까요?", ["28개", "20개", "40개"], "사랑니 4개까지 모두 나면 32개예요. 아이의 젖니는 20개예요.", "Brush your teeth every day.", "날마다 이를 닦아요."],
    ["pupil", "👁️", "어두운 곳에 들어가면 눈동자는 어떻게 될까요?", ["커져요", "작아져요", "그대로예요"], "눈동자를 크게 열어야 빛이 더 많이 들어와요. 거울 앞에서 불을 켜면 작아지는 것을 볼 수 있어요.", "It is dark in here.", "여기는 어두워요."],
  ]),
  ...cards("nature", [
    ["jupiter", "🪐", "태양계에서 가장 큰 행성은?", ["목성", "토성", "해왕성"], "목성 안에는 지구가 1,300개쯤 들어갈 수 있어요.", "Jupiter is the biggest planet.", "목성은 가장 큰 행성이에요."],
    ["sun", "🌞", "태양은 무엇일까요?", ["별", "행성", "위성"], "스스로 빛을 내면 별이에요. 태양은 우리와 가장 가까운 별이라 커 보여요.", "The Sun is a star.", "태양은 별이에요."],
    ["moon", "🌙", "초승달, 반달, 보름달로 모양이 바뀌는 까닭은?", ["햇빛 받은 쪽이 보이는 정도가 달라져서", "지구 그림자에 가려서", "구름에 가려서"], "달은 지구를 돌아서, 밝은 쪽이 날마다 다르게 보여요. 지구 그림자에 가리는 것은 월식이에요.", "The moon looks different tonight.", "오늘 밤은 달이 달라 보여요."],
    ["spider", "🕷️", "이 가운데 곤충이 아닌 것은?", ["거미", "개미", "나비"], "곤충은 다리가 6개예요. 거미는 8개라서 곤충이 아니에요.", "A spider has eight legs.", "거미는 다리가 여덟 개예요."],
    ["dolphin", "🐬", "이 가운데 물고기가 아닌 것은?", ["돌고래", "상어", "참치"], "돌고래는 새끼에게 젖을 먹이고, 물 위로 올라와 숨을 쉬는 포유류예요.", "Dolphins are not fish.", "돌고래는 물고기가 아니에요."],
    ["rainbow", "🌈", "무지개를 보려면 해는 어디 있어야 할까요?", ["내 등 뒤", "내 앞", "바로 머리 위"], "등 뒤에서 온 햇빛이 앞쪽 물방울에서 꺾이고 되돌아와서 여러 색으로 보여요.", "Look! There is a rainbow!", "봐요! 무지개예요!"],
    ["ice", "🧊", "얼음이 물에 뜨는 까닭은?", ["얼면서 부피가 늘어나서", "차가운 것은 모두 떠서", "물이 밀어내기 싫어해서"], "물은 얼면 부피가 늘어 같은 크기의 물보다 가벼워져요. 그래서 꽉 채운 물병을 얼리면 터질 수 있어요.", "Ice floats on water.", "얼음은 물에 떠요."],
    ["air", "💨", "공기에 가장 많이 들어 있는 기체는?", ["질소", "산소", "이산화탄소"], "질소가 약 78%, 산소가 약 21%예요. 나머지는 1%쯤이에요.", "We need air to live.", "우리는 살려면 공기가 필요해요."],
    ["thunder", "⚡", "번개가 치고 3초 뒤에 천둥이 들렸어요. 얼마나 멀까요?", ["1km쯤", "100m쯤", "30km쯤"], "소리는 1초에 약 340m를 가요. 3초면 1km쯤이에요. 천둥이 들리면 건물 안으로 들어가요.", "Go inside when you hear thunder.", "천둥소리가 들리면 안으로 들어가요."],
    ["tide", "🌊", "바닷물이 날마다 들어왔다 나가는 가장 큰 까닭은?", ["달이 끌어당겨서", "바람이 불어서", "강물이 흘러들어서"], "달이 바닷물을 끌어당겨 밀물과 썰물이 생겨요. 태양도 조금 거들어요.", "The tide is coming in.", "밀물이 들어오고 있어요."],
    ["diamond", "💎", "다이아몬드와 연필심은 같은 원소로 되어 있어요. 무엇일까요?", ["탄소", "철", "산소"], "같은 탄소라도 어떻게 이어졌는지에 따라 아주 단단하기도, 쉽게 벗겨지기도 해요.", "Diamonds are very hard.", "다이아몬드는 아주 단단해요."],
    ["butterfly", "🦋", "나비는 맛을 어디로 느낄까요?", ["발", "날개", "눈"], "나비는 발에 맛을 느끼는 곳이 있어서, 잎에 앉으면 알을 낳기 좋은 잎인지 알아요.", "Butterflies taste with their feet.", "나비는 발로 맛을 느껴요."],
  ]),
  ...cards("words", [
    ["date", "📅", "맞는 말은? “오늘이 몇 월 ○○이지?”", ["며칠", "몇일", "몇 일"], "날짜는 언제나 '며칠'로 써요. '몇일'은 없는 말이에요.", "What's the date today?", "오늘이 며칠이에요?"],
    ["long", "👋", "맞는 말은? “정말 ○○○이야!”", ["오랜만", "오랫만", "오렌만"], "'오래간만'이 줄어든 말이라 '오랜만'이에요. '오랫동안'은 ㅅ을 써요.", "Long time no see!", "오랜만이야!"],
    ["dishes", "🍽️", "그릇을 씻는 일을 바르게 쓴 것은?", ["설거지", "설겆이", "설걷이"], "예전에는 '설겆이'로 썼지만 지금은 소리 나는 대로 '설거지'가 맞아요.", "I'll do the dishes.", "제가 설거지할게요."],
    ["soon", "⏱️", "맞는 말은? “밥을 ○○ 다 먹었어.”", ["금세", "금새", "금쎄"], "'금시에'가 줄어든 말이라 '금세'예요. '어느새'는 '사이'가 줄어서 '새'로 써요.", "I'll be back soon.", "금세 돌아올게요."],
    ["absurd", "😶", "맞는 말은? “정말 ○○○○!”", ["어이없다", "어의없다", "어이업다"], "'어이'는 '어처구니'와 같은 뜻이에요. '어의'는 임금을 돌보던 의사예요.", "That's ridiculous!", "정말 어이없다!"],
    ["three", "🗓️", "'사흘'은 며칠일까요?", ["3일", "4일", "10일"], "하루, 이틀, 사흘, 나흘, 닷새예요. '사'로 시작하지만 3일이에요.", "I stayed for three days.", "사흘 동안 머물렀어요."],
    ["better", "🤒", "맞는 말은? “감기가 빨리 ○○○ 좋겠어.”", ["나았으면", "낳았으면", "낫았으면"], "병이 없어지는 것은 '낫다', 아기나 알은 '낳다'예요. '낫다'는 '나아, 나았다'로 바뀌어요.", "Get well soon.", "빨리 나으세요."],
    ["birds", "🐦", "'일석이조'와 뜻이 같은 말은?", ["꿩 먹고 알 먹기", "소 귀에 경 읽기", "티끌 모아 태산"], "돌 하나로 새 두 마리를 잡듯, 한 가지 일로 두 가지를 얻는다는 뜻이에요.", "Kill two birds with one stone.", "일석이조예요."],
    ["resolve", "📔", "일기를 쓰기로 하고 사흘 만에 그만두었어요. 어울리는 말은?", ["작심삼일", "대기만성", "이심전심"], "'마음먹은 것이 사흘을 못 간다'는 뜻이에요. 사흘마다 다시 마음먹어도 돼요!", "Don't give up.", "포기하지 마세요."],
    ["barn", "🐄", "'소 잃고 외양간 고친다'는 언제 쓸까요?", ["일이 잘못된 뒤에야 손을 쓸 때", "미리 잘 준비했을 때", "동물을 돌볼 때"], "이미 늦었다는 뜻이에요. 그래도 고쳐 두면 다음 소는 지킬 수 있겠죠?", "It's too late now.", "이제는 너무 늦었어요."],
    ["today", "🏪", "가게 문에 '금일 휴업'이라고 써 있어요. 쉬는 날은?", ["오늘", "금요일", "내일"], "금일(今日)은 '오늘'이에요. 작일은 어제, 명일은 내일이에요.", "We are closed today.", "오늘은 쉽니다."],
    ["letters", "🔤", "지금 쓰는 한글의 기본 글자(자음과 모음)는 모두 몇 개?", ["24개", "26개", "28개"], "자음 14개와 모음 10개예요. 처음 만들 때는 28개였고, 26개는 영어 알파벳이에요.", "Hangul has 24 basic letters.", "한글에는 기본 글자가 24개 있어요."],
  ]),
  ...cards("culture", [
    ["rings", "🏅", "올림픽 깃발의 동그라미 다섯 개가 뜻하는 것은?", ["다섯 대륙", "다섯 종목", "다섯 나라"], "다섯 대륙의 선수들이 만나 하나가 된다는 뜻이에요.", "There are five rings on the flag.", "깃발에는 고리가 다섯 개 있어요."],
    ["soccer", "⚽", "축구에서 한 팀은 몇 명이 뛸까요?", ["11명", "9명", "15명"], "골키퍼 1명까지 11명이에요. 야구는 9명, 15명은 럭비예요.", "Each team has eleven players.", "한 팀은 열한 명이에요."],
    ["mona", "🖼️", "'모나리자'를 그린 사람은?", ["레오나르도 다빈치", "미켈란젤로", "피카소"], "다빈치는 화가이면서 하늘을 나는 기계와 사람의 몸도 연구했어요.", "Who painted this picture?", "이 그림은 누가 그렸나요?"],
    ["piano", "🎹", "피아노의 건반은 보통 몇 개일까요?", ["88개", "66개", "100개"], "흰 건반 52개와 검은 건반 36개예요.", "Can you play the piano?", "피아노를 칠 줄 알아요?"],
    ["cello", "🎻", "활로 줄을 켜서 소리 내는 악기는?", ["첼로", "트럼펫", "플루트"], "첼로와 바이올린은 줄을 켜는 현악기예요. 트럼펫과 플루트는 불어서 소리 내요.", "She plays the cello.", "그는 첼로를 켜요."],
    ["gogh", "🌌", "'별이 빛나는 밤'을 그린 사람은?", ["빈센트 반 고흐", "클로드 모네", "파블로 피카소"], "고흐가 병원 창밖으로 본 새벽 풍경에 상상한 마을을 더해 그렸어요.", "I like this starry night.", "나는 이 별이 빛나는 밤이 좋아요."],
    ["deaf", "🎼", "귀가 거의 들리지 않게 된 뒤에도 교향곡을 쓴 사람은?", ["베토벤", "모차르트", "쇼팽"], "'합창' 교향곡을 처음 연주한 날, 박수 소리를 듣지 못해 옆 사람이 돌려세워 주었다고 해요.", "He never stopped writing music.", "그는 음악 쓰기를 멈추지 않았어요."],
    ["samul", "🥁", "사물놀이에 쓰지 않는 악기는?", ["가야금", "장구", "징"], "사물놀이의 네 악기는 꽹과리, 징, 장구, 북이에요. 가야금은 줄을 뜯는 악기예요.", "Let's play the drums.", "북을 쳐요."],
    ["green", "🎨", "파란 물감과 노란 물감을 섞으면?", ["초록", "보라", "주황"], "파랑과 빨강은 보라, 빨강과 노랑은 주황이 돼요.", "Blue and yellow make green.", "파랑과 노랑을 섞으면 초록이 돼요."],
    ["pansori", "🪭", "판소리에서 북을 치며 “얼씨구!” 하고 흥을 돋우는 사람은?", ["고수", "명창", "광대"], "소리꾼 한 사람과 고수 한 사람이면 판소리를 할 수 있어요. “얼씨구” 같은 말은 추임새라고 해요.", "The drummer keeps the beat.", "북 치는 사람이 박자를 맞춰요."],
    ["baduk", "⚫", "바둑판에는 가로줄과 세로줄이 각각 몇 개일까요?", ["19개", "15개", "21개"], "줄이 만나는 곳은 19×19, 모두 361곳이에요.", "It's your turn.", "당신 차례예요."],
    ["love", "🎾", "테니스에서 0점을 부르는 말은?", ["러브", "제로", "올"], "0점은 러브, 그다음은 15, 30, 40으로 세요. '올'은 두 사람의 점수가 같다는 말이에요.", "The score is fifteen-love.", "점수는 15 대 0이에요."],
  ]),
  ...cards("life", [
    ["119", "🚒", "불이 났거나 사람이 크게 다쳤을 때 거는 번호는?", ["119", "112", "114"], "119는 불과 구급, 112는 경찰이에요. 있는 곳을 먼저 말하고, 끊으라고 할 때까지 끊지 않아요.", "Call an ambulance, please.", "구급차를 불러 주세요."],
    ["110", "☎️", "나랏일이나 민원을 어디에 물어야 할지 모를 때 거는 번호는?", ["110", "119", "112"], "정부민원안내 110이에요. 급하지 않은 상담은 110으로 해야 119와 112가 급한 전화를 받을 수 있어요.", "Who should I ask?", "누구에게 물어봐야 하나요?"],
    ["expiry", "🥛", "'소비기한'은 무슨 뜻일까요?", ["잘 보관하면 먹어도 안전한 기한", "가게에서 팔 수 있는 기한", "만든 날짜"], "가게에서 팔 수 있는 기한은 '유통기한'이에요. 보관 방법을 지켰을 때의 이야기이고, 소비기한이 지나면 먹지 않아요.", "Check the date on the milk.", "우유의 날짜를 확인해요."],
    ["quake", "🏚️", "집에서 지진으로 크게 흔들릴 때 가장 먼저 할 일은?", ["탁자 아래로 들어가 머리를 지켜요", "엘리베이터를 타고 내려가요", "창가로 가서 밖을 봐요"], "흔들림이 멈추면 가스와 전기를 끄고, 문을 열어 나갈 길을 만든 뒤 계단으로 나가요.", "Get under the table!", "탁자 아래로 들어가요!"],
    ["stairs", "🔥", "건물에 불이 나서 밖으로 나갈 때 무엇을 이용할까요?", ["계단", "엘리베이터", "창문"], "엘리베이터는 멈추거나 연기가 찰 수 있어요. 자세를 낮추고 젖은 천으로 코와 입을 막아요.", "Use the stairs in a fire.", "불이 나면 계단을 이용해요."],
    ["bleach", "🧴", "락스를 식초나 산성 세제와 섞으면?", ["몸에 해로운 기체가 나와요", "더 안전해져요", "아무 일도 없어요"], "염소 기체가 나와 숨쉬기 힘들어질 수 있어요. 세제는 섞지 말고 창문을 열고 써요.", "Never mix cleaning products.", "세제를 절대 섞지 마세요."],
    ["battery", "🔋", "다 쓴 건전지는 어디에 버릴까요?", ["폐건전지 수거함", "일반 쓰레기통", "음식물 쓰레기통"], "불이 나거나 해로운 물질이 새어 나올 수 있어서 따로 모아요. 주민센터나 아파트에 수거함이 있어요.", "Don't throw batteries in the trash.", "건전지를 쓰레기통에 버리지 마세요."],
    ["aed", "💗", "자동심장충격기(AED)는 어떤 사람에게 쓸까요?", ["심장이 멈춘 사람", "다리가 부러진 사람", "화상을 입은 사람"], "먼저 119에 신고하고 가슴을 눌러요. 기계를 켜면 어떻게 할지 말로 알려 줘요.", "Bring the AED, please.", "자동심장충격기를 가져다주세요."],
    ["sign", "⚠️", "빨간 테두리에 노란 바탕인 세모 표지판의 뜻은?", ["조심하세요", "들어가지 마세요", "주차장이에요"], "세모는 '주의'예요. 하면 안 되는 것은 주로 빨간 동그라미로 알려 줘요.", "Watch out!", "조심하세요!"],
    ["password", "🔑", "가장 안전한 비밀번호는?", ["길고, 사이트마다 다른 것", "외우기 쉬운 내 생일", "모든 곳에 똑같은 것"], "한 곳에서 새어 나가도 다른 곳은 지킬 수 있어요. 두 단계 인증까지 켜면 더 좋아요.", "Don't share your password.", "비밀번호를 알려 주지 마세요."],
    ["phishing", "📱", "“택배 주소가 틀렸어요”라는 문자에 모르는 링크가 있어요. 어떻게 할까요?", ["누르지 않고 택배 회사 앱에서 확인해요", "얼른 눌러 주소를 고쳐요", "답장으로 주소를 보내요"], "가짜 문자일 수 있어요. 링크를 눌렀다면 어른에게 알리고 118(인터넷 상담)에 물어봐요.", "Don't click on strange links.", "이상한 링크를 누르지 마세요."],
    ["nose", "👃", "코피가 날 때 알맞은 방법은?", ["고개를 살짝 앞으로 숙이고 콧방울을 눌러요", "고개를 뒤로 젖혀요", "똑바로 누워요"], "뒤로 젖히면 피가 목으로 넘어가요. 앉아서 10분 넘게 계속 눌러요. 15분이 지나도 멈추지 않으면 병원에 가요.", "My nose is bleeding.", "코피가 나요."],
  ]),
  ...rumors([
    ["bat", "🦇", "박쥐는 앞을 전혀 보지 못한다", false, "박쥐도 눈으로 봐요. 많은 박쥐가 어두운 곳에서는 소리를 내고 되돌아오는 메아리도 함께 써요.", "Bats are not blind.", "박쥐는 앞을 못 보지 않아요."],
    ["goldfish", "🐠", "금붕어의 기억은 3초뿐이다", false, "금붕어는 먹이 주는 때와 소리를 몇 달 동안 기억하기도 해요.", "Goldfish have good memories.", "금붕어는 기억력이 좋아요."],
    ["wall", "🧱", "달에서 맨눈으로 만리장성이 보인다", false, "만리장성은 길지만 폭이 좁아서 달에서는 보이지 않아요. 가까운 우주에서도 맨눈으로 찾기 어려워요.", "You can't see it from the moon.", "달에서는 그것을 볼 수 없어요."],
    ["lightning", "🌩️", "번개는 같은 곳에 두 번 치지 않는다", false, "높은 건물은 한 해에도 여러 번 맞아요. 번개 친 곳이라고 안전하지 않아요.", "Lightning can strike twice.", "번개는 두 번 칠 수 있어요."],
    ["tongue", "👅", "단맛은 혀끝에서만 느낀다", false, "혀 전체에서 여러 맛을 느껴요. 옛날 연구가 잘못 알려져 생긴 이야기예요.", "This tastes sweet.", "이것은 단맛이 나요."],
    ["brain", "🧠", "사람은 뇌를 10%만 쓴다", false, "뇌를 찍어 보면 거의 모든 곳이 일해요. 잠잘 때도 바빠요.", "Your brain is always busy.", "뇌는 언제나 바빠요."],
    ["camel", "🐫", "낙타의 혹에는 물이 들어 있다", false, "혹에는 지방이 들어 있어요. 먹을 것이 없을 때 힘을 내는 데 써요.", "Camels store fat in their humps.", "낙타는 혹에 지방을 저장해요."],
    ["chameleon", "🦎", "카멜레온은 어떤 무늬 위에서든 똑같이 따라 변한다", false, "주로 기분이나 온도에 따라, 또는 서로 신호를 보내려고 색을 바꿔요. 체크무늬를 따라 하지는 못해요.", "It can change its color.", "그것은 색을 바꿀 수 있어요."],
    ["ostrich", "🪶", "타조는 무서우면 머리를 모래에 묻는다", false, "땅에 만든 둥지의 알을 굴려 주는 모습이 그렇게 보여요. 무서우면 달리거나 납작 엎드려요.", "Ostriches can run very fast.", "타조는 아주 빨리 달릴 수 있어요."],
    ["fan", "🌀", "문 닫고 선풍기를 틀고 자면 숨을 못 쉰다", false, "선풍기는 공기를 섞을 뿐 산소를 없애지 않아요. 너무 더운 날은 물을 자주 마시고 시원한 곳으로 가요.", "Turn on the fan, please.", "선풍기를 켜 주세요."],
    ["hair", "✂️", "털을 깎으면 더 굵게 자란다", false, "잘린 끝이 뭉툭해서 굵어 보일 뿐이에요. 굵기는 피부 속 뿌리에서 정해져요.", "I need a haircut.", "머리를 잘라야겠어요."],
    ["bull", "🐂", "황소는 빨간색을 보면 화를 낸다", false, "소는 빨간색을 잘 구별하지 못해요. 흔들리는 천의 움직임에 달려드는 거예요.", "The bull is angry.", "황소가 화났어요."],
    ["banana", "🍌", "식물학에서는 바나나가 베리(장과)에 들어간다", true, "씨방 하나가 통째로 말랑한 열매가 되면 베리예요. 포도와 토마토도 베리인데, 딸기는 아니에요.", "A banana is a berry.", "바나나는 베리예요."],
    ["bear", "🐻‍❄️", "북극곰의 피부는 검은색이다", true, "털은 투명하고 속이 비어 있어서 빛이 흩어져 하얗게 보여요. 그 아래 피부는 까매요.", "Polar bears have black skin.", "북극곰은 피부가 검어요."],
    ["venus", "🌟", "금성에서는 스스로 한 바퀴 도는 시간이 1년보다 길다", true, "한 바퀴 도는 데 지구 날짜로 243일쯤, 태양을 도는 데 225일쯤 걸려요.", "Venus turns very slowly.", "금성은 아주 천천히 돌아요."],
    ["octopus", "🐙", "문어의 피는 파란색이다", true, "철 대신 구리가 든 물질이 산소를 날라서 파랗게 보여요. 심장도 3개예요.", "An octopus has blue blood.", "문어는 피가 파래요."],
    ["jelly", "🪼", "해파리에게는 뇌가 없다", true, "뇌와 심장이 없어도 몸에 퍼진 신경으로 빛과 닿는 느낌을 알아채요.", "Jellyfish have no brains.", "해파리는 뇌가 없어요."],
    ["eiffel", "🗼", "에펠탑은 여름에 키가 조금 커진다", true, "쇠는 따뜻해지면 늘어나요. 더운 날에는 몇 센티미터쯤 높아져요.", "Metal gets longer when it is hot.", "금속은 뜨거우면 길어져요."],
    ["silent", "🌕", "달에서는 옆 사람이 소리쳐도 공기로는 들리지 않는다", true, "달에는 소리를 전해 줄 공기가 거의 없어요. 그래서 우주 비행사는 무전으로 이야기해요.", "It is very quiet on the moon.", "달은 아주 조용해요."],
    ["strawberry", "🍓", "딸기 겉에 붙은 작은 알갱이가 진짜 열매다", true, "알갱이 하나하나가 열매이고 그 속에 씨가 있어요. 빨간 부분은 꽃을 받치던 꽃턱이 자란 거예요.", "I love strawberries.", "나는 딸기를 정말 좋아해요."],
    ["shark", "🦈", "상어 무리는 나무보다 먼저 지구에 나타났다", true, "상어를 닮은 물고기는 4억 년 전쯤, 나무는 3억 9천만 년 전쯤 나타났어요. 오늘날 같은 상어는 훨씬 뒤에 나왔어요.", "Shark-like fish came before trees.", "상어를 닮은 물고기는 나무보다 먼저 나타났어요."],
    ["flamingo", "🦩", "플라밍고가 분홍색인 것은 먹이 때문이다", true, "새우와 물풀에 든 색소가 깃털에 쌓여요. 갓 태어난 새끼는 회색이에요.", "Flamingos are pink.", "플라밍고는 분홍색이에요."],
    ["zebra", "🦓", "얼룩말의 줄무늬는 한 마리 한 마리 다르다", true, "사람의 지문처럼 모두 달라서 연구자들이 줄무늬로 누구인지 알아봐요.", "Every zebra is different.", "얼룩말은 모두 달라요."],
    ["otter", "🦦", "해달은 물에 누워 자면서 서로 손을 잡기도 한다", true, "떠내려가지 않으려고 해초를 몸에 감고 자기도 해요.", "Sea otters hold hands.", "해달은 손을 잡아요."],
  ]),
];

export const cardOf = (id: string) => CARDS.find((c) => c.id === id);
export const cardsIn = (field: FieldId) => CARDS.filter((c) => c.field === field);
export const ROUND_CARDS = 8;

export type Notes = { known: string[]; again: string[] };
/** Cards to look at again come first, then new ones, then old friends. The order inside the round is mixed. */
export function newRound(pool: Card[], { known, again }: Notes, rnd: () => number = Math.random): Card[] {
  const rank = (c: Card) => (again.includes(c.id) ? 0 : known.includes(c.id) ? 2 : 1);
  const picked = shuffle(pool, rnd).sort((a, b) => rank(a) - rank(b)).slice(0, ROUND_CARDS);
  return shuffle(picked, rnd);
}

/** `misses[i]` belongs to `round[i]`. Right at the first try puts the card in the notebook; a miss marks it for another look. */
export function noteRound({ known, again }: Notes, round: Card[], misses: number[]): Notes {
  const right = round.filter((_, i) => misses[i] === 0).map((c) => c.id);
  const missed = round.filter((_, i) => misses[i] > 0).map((c) => c.id);
  return {
    known: [...new Set([...known, ...right])],
    again: [...new Set([...again.filter((id) => !right.includes(id)), ...missed])],
  };
}

export const knownIn = (field: FieldId, known: string[]) => cardsIn(field).filter((c) => known.includes(c.id)).length;
