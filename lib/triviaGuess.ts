import { shuffle } from "./cookRecipes";

/** The guessing room: numbers to estimate on a slider, and things to put in order. Nothing here touches React or the stores. */
export type Guess = { id: string; emoji: string; q: string; unit: string; min: number; max: number; step: number; answer: number; why: string; en: string };
const g = (id: string, emoji: string, q: string, unit: string, [min, max, step]: [number, number, number], answer: number, why: string, en: string): Guess => ({ id, emoji, q, unit, min, max, step, answer, why, en });

export const GUESSES: Guess[] = [
  g("bones", "🦴", "어른의 뼈는 모두 몇 개일까요?", "개", [50, 600, 1], 206, "손과 발에만 절반이 넘게 모여 있어요.", "An adult has 206 bones."),
  g("everest", "🏔️", "에베레스트산의 높이는?", "m", [1000, 20000, 50], 8849, "여객기가 나는 높이(10km쯤)에 거의 닿아요.", "How high is Mount Everest?"),
  g("moon", "🌕", "지구에서 달까지의 거리는?", "만 km", [1, 100, 1], 38, "지구를 30개쯤 나란히 놓은 거리예요.", "How far is the moon?"),
  g("sunlight", "☀️", "햇빛이 태양에서 지구까지 오는 데 걸리는 시간은?", "분", [1, 60, 1], 8, "8분 20초쯤이에요. 우리는 언제나 8분 전의 태양을 보고 있어요.", "It takes about eight minutes."),
  g("marathon", "🏃", "마라톤에서 달리는 거리는?", "km", [5, 100, 1], 42, "정확히는 42.195km예요. 학교 운동장(200m) 210바퀴쯤이에요.", "A marathon is about 42 kilometers."),
  g("heart", "❤️", "심장은 하루에 몇 번쯤 뛸까요?", "만 번", [1, 60, 1], 10, "1분에 70번이면 하루에 10만 번쯤이에요. 자는 동안에도 쉬지 않아요.", "Your heart never stops."),
  g("un", "🌐", "유엔(국제 연합) 회원국은 몇 나라일까요?", "나라", [50, 400, 1], 193, "우리나라와 북한은 1991년에 함께 들어갔어요.", "How many countries are there?"),
  g("whale", "🐋", "지금까지 알려진 가장 긴 대왕고래의 몸길이는?", "m", [5, 100, 1], 30, "버스 세 대를 이은 길이예요. 지구에 살았던 동물 가운데 가장 무거워요.", "The blue whale is huge."),
  g("lotte", "🏙️", "서울 롯데월드타워의 높이는?", "m", [100, 1500, 5], 555, "123층이고, 우리나라에서 가장 높은 건물이에요.", "This tower has 123 floors."),
  g("sunheat", "🔥", "태양 겉면의 온도는?", "℃", [500, 20000, 100], 5500, "쇠가 녹는 온도(약 1,500℃)의 세 배가 넘어요. 태양 속은 훨씬 더 뜨거워요.", "The Sun is very hot."),
  g("around", "🌍", "적도를 따라 지구를 한 바퀴 돌면?", "만 km", [1, 30, 1], 4, "비행기로 쉬지 않고 날아도 이틀 가까이 걸려요.", "Let's travel around the world."),
  g("salt", "🌊", "지구에 있는 물 가운데 바닷물은 몇 %일까요?", "%", [10, 100, 1], 97, "마실 수 있는 민물은 3%쯤이고, 그것도 대부분 얼음이에요.", "Most water is salty."),
  g("watery", "💧", "어른 몸에서 물이 차지하는 무게는 몇 %쯤일까요?", "%", [5, 100, 1], 60, "사람마다 다르지만 절반이 넘어요. 아기는 더 많아요.", "Drink enough water."),
  g("express", "🛣️", "서울과 부산을 잇는 경부고속도로의 길이는?", "km", [50, 1500, 1], 416, "쉬지 않고 시속 100km로 달려도 네 시간이 넘게 걸려요.", "Busan is far from Seoul."),
];

export const GUESS_ROUND = 5;
/** How far off a guess is, against the answer. 0.1 is ten percent. */
export const offBy = (q: Guess, guess: number) => Math.abs(guess - q.answer) / q.answer;
/** Counted as misses, like the quizzes: close enough is none, and a wild guess is three. */
export function judgeGuess(q: Guess, guess: number): { misses: number; say: string } {
  const off = offBy(q, guess);
  if (off <= 0.1) return { misses: 0, say: "딱 맞혔어요!" };
  if (off <= 0.25) return { misses: 1, say: "아주 가까워요!" };
  if (off <= 0.5) return { misses: 2, say: "조금 멀었어요." };
  return { misses: 3, say: guess > q.answer ? "생각보다 작은 수예요." : "생각보다 큰 수예요." };
}
export const startAt = (q: Guess) => q.min + Math.round((q.max - q.min) / 2 / q.step) * q.step;
export const num = (n: number) => n.toLocaleString("ko-KR");

/** Listed from the first to the last. `value` is shown once the thing stands in its place. */
export type Line = { id: string; emoji: string; q: string; first: string; last: string; things: { emoji: string; name: string; value: string }[]; why: string; en: string };
const line = (id: string, emoji: string, q: string, [first, last]: [string, string], things: [string, string, string][], why: string, en: string): Line => ({
  id, emoji, q, first, last, things: things.map(([e, name, value]) => ({ emoji: e, name, value })), why, en,
});

export const LINES: Line[] = [
  line("planets", "☀️", "태양에서 가까운 행성부터", ["가까운 것", "먼 것"], [["⚪", "수성", "첫째"], ["🟡", "금성", "둘째"], ["🌍", "지구", "셋째"], ["🔴", "화성", "넷째"]], "그다음은 목성, 토성, 천왕성, 해왕성이에요.", "Earth is the third planet."),
  line("mountains", "⛰️", "낮은 산부터", ["낮은 산", "높은 산"], [["🍁", "설악산", "1,708m"], ["🌲", "지리산", "1,915m"], ["🌋", "한라산", "1,947m"], ["❄️", "백두산", "2,744m"]], "남한에서는 한라산, 한반도에서는 백두산이 가장 높아요.", "Which mountain is higher?"),
  line("speed", "💨", "느린 것부터", ["느린 것", "빠른 것"], [["🚶", "걷는 사람", "시속 4km쯤"], ["🚲", "자전거", "시속 15km쯤"], ["🚄", "KTX", "시속 300km"], ["✈️", "여객기", "시속 900km쯤"]], "여객기는 걷는 사람보다 200배 넘게 빨라요.", "A plane is faster than a train."),
  line("weight", "⚖️", "가벼운 동물부터", ["가벼운 것", "무거운 것"], [["🐭", "생쥐", "20g쯤"], ["🐱", "고양이", "4kg쯤"], ["🦁", "사자", "190kg쯤"], ["🐘", "코끼리", "5,000kg쯤"]], "코끼리 한 마리는 고양이 천 마리보다 무거워요.", "An elephant is very heavy."),
  line("towers", "🏗️", "낮은 것부터", ["낮은 것", "높은 것"], [["🏛️", "피사의 사탑", "56m쯤"], ["🗽", "자유의 여신상", "93m"], ["🗼", "에펠탑", "330m"], ["🏙️", "부르즈 할리파", "828m"]], "자유의 여신상은 받침대까지 잰 높이예요. 네 곳 모두 여행 메뉴에서 찾아보세요.", "Which one is taller?"),
  line("oceans", "🌊", "좁은 바다부터", ["좁은 바다", "넓은 바다"], [["🧊", "북극해", "다섯 바다 중 가장 좁아요"], ["🐚", "인도양", "셋째로 넓어요"], ["🚢", "대서양", "둘째로 넓어요"], ["🐋", "태평양", "가장 넓어요"]], "태평양은 북극해보다 열 배 넘게 넓어요.", "The ocean is wide and deep."),
  line("globes", "🪐", "작은 것부터", ["작은 것", "큰 것"], [["🌕", "달", "지름 3,500km쯤"], ["🔴", "화성", "지름 6,800km쯤"], ["🌍", "지구", "지름 12,700km쯤"], ["🟠", "목성", "지름 14만 km쯤"]], "달의 지름은 지구의 4분의 1쯤이에요.", "Mars is smaller than Earth."),
  line("strings", "🎻", "낮은 소리를 내는 악기부터", ["낮은 소리", "높은 소리"], [["🎸", "콘트라베이스", "가장 커요"], ["🪑", "첼로", "앉아서 켜요"], ["🎼", "비올라", "바이올린보다 조금 커요"], ["🎻", "바이올린", "가장 작아요"]], "몸이 크고 줄이 길수록 낮은 소리가 나요.", "The violin has a high sound."),
  line("legs", "🦵", "다리가 적은 것부터", ["적은 것", "많은 것"], [["🐔", "닭", "2개"], ["🐶", "강아지", "4개"], ["🐜", "개미", "6개"], ["🕷️", "거미", "8개"]], "꽃게는 집게발까지 10개예요.", "How many legs does it have?"),
  line("length", "📏", "짧은 길이부터", ["짧은 것", "긴 것"], [["🐜", "1센티미터", "1cm"], ["📺", "1인치", "2.54cm"], ["👣", "1피트", "30.48cm"], ["🚪", "1미터", "100cm"]], "TV와 휴대폰 화면은 대각선 길이를 인치로 말해요.", "One foot is twelve inches."),
  line("heat", "🌡️", "차가운 것부터", ["차가운 것", "뜨거운 것"], [["🍨", "냉동실", "영하 18℃"], ["🧊", "녹고 있는 얼음", "0℃"], ["🙂", "사람의 몸", "36.5℃쯤"], ["♨️", "끓는 물", "100℃"]], "높은 산에서는 공기가 누르는 힘이 약해서 물이 100℃보다 낮은 온도에서 끓어요.", "The water is boiling."),
  line("days", "🗓️", "짧은 날수부터", ["짧은 것", "긴 것"], [["🌅", "이틀", "2일"], ["🌤️", "나흘", "4일"], ["🌙", "이레", "7일"], ["🎑", "열흘", "10일"]], "하루, 이틀, 사흘, 나흘, 닷새, 엿새, 이레, 여드레, 아흐레, 열흘이에요.", "See you in ten days."),
];
export const LINE_ROUND = 3;

export const newGuesses = (rnd: () => number = Math.random) => shuffle(GUESSES, rnd).slice(0, GUESS_ROUND);
/** Each line comes with its things mixed up, never already in order. */
export function newLines(rnd: () => number = Math.random) {
  return shuffle(LINES, rnd)
    .slice(0, LINE_ROUND)
    .map((l) => {
      let mixed = shuffle(l.things, rnd);
      while (mixed.every((t, i) => t === l.things[i])) mixed = shuffle(l.things, rnd);
      return { line: l, mixed };
    });
}
