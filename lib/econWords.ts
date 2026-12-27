import { shuffle } from "./cookRecipes";

/**
 * Words of the economy, and keeping money safe. No React and no stores, so `npm test` can check it.
 * Checked December 2026: deposits are covered up to 100 million won per institution, interest included (Financial Services
 * Commission, from 2025-09-01); interest above 20% a year is void; report fraud to 112, ask 1332. Look again before changing.
 */
export type EconWord = { id: string; emoji: string; ko: string; en: string; mean: string; /** A scene that shows the word without saying it. */ scene: string; group: GroupId };
export type GroupId = "market" | "money" | "invest" | "country";
export const GROUPS: { id: GroupId; ko: string }[] = [
  { id: "market", ko: "시장과 가게" },
  { id: "money", ko: "벌고 쓰고 모으기" },
  { id: "invest", ko: "저축과 투자" },
  { id: "country", ko: "나라와 세계" },
];
const word = (group: GroupId, id: string, emoji: string, ko: string, en: string, mean: string, scene: string): EconWord => ({ group, id, emoji, ko, en, mean, scene });
export const WORDS: EconWord[] = [
  word("market", "demand", "🙋", "수요", "demand", "사람들이 사려고 하는 마음과 그 양", "더운 날이면 시원한 음료를 사려는 사람이 많아져요."),
  word("market", "supply", "🚚", "공급", "supply", "팔려고 시장에 내놓는 마음과 그 양", "딸기 농사가 잘돼서 시장에 딸기가 많이 나왔어요."),
  word("market", "cost", "🧾", "원가", "cost", "물건을 만드는 데 드는 돈", "빵 하나를 만드는 데 밀가루와 버터, 전기까지 800원이 들어요."),
  word("market", "profit", "💰", "이익", "profit", "판 돈에서 든 돈을 모두 빼고 남은 것", "10만 원어치를 팔고, 재료비와 자릿세 7만 원을 빼니 3만 원이 남았어요."),
  word("market", "compete", "🏁", "경쟁", "competition", "비슷한 것을 파는 곳끼리 손님을 두고 겨루는 것", "길 건너에 빵집이 생기자 두 가게 모두 값을 내리고 맛을 바꿨어요."),
  word("market", "scarce", "💎", "희소성", "scarcity", "원하는 만큼 넉넉하지 않은 것", "갖고 싶은 사람은 많은데 물건은 열 개뿐이에요."),
  word("money", "income", "💵", "소득", "income", "일하거나 가게를 하거나 재산을 굴려서 번 돈", "이번 달 월급이 통장에 들어왔어요."),
  word("money", "spend", "🛒", "소비", "consumption", "필요한 것을 사는 데 돈을 쓰는 것", "점심을 사 먹고 버스를 타고 공책을 샀어요."),
  word("money", "budget", "📒", "예산", "budget", "얼마를 어디에 쓸지 미리 짜 둔 계획", "용돈을 받자마자 간식 5천 원, 저금 3천 원으로 나눠 적었어요."),
  word("money", "choice", "🔀", "기회비용", "opportunity cost", "하나를 고르느라 포기한 것 가운데 가장 큰 가치", "영화를 보러 가느라 그 시간에 할 수 있던 아르바이트를 포기했어요."),
  word("money", "credit", "💳", "신용", "credit", "약속한 돈을 제때 갚을 거라는 믿음", "늘 날짜에 맞춰 갚는 사람이라 은행이 돈을 더 좋은 조건으로 빌려줘요."),
  word("money", "loan", "🤝", "대출", "loan", "이자를 내기로 하고 돈을 빌리는 것", "집을 사려고 은행에서 돈을 빌리고 다달이 나누어 갚아요."),
  word("invest", "interest", "🌱", "이자", "interest", "돈을 맡기거나 빌린 값으로 주고받는 돈", "은행에 100만 원을 맡겼더니 일 년 뒤 3만 원을 더 줬어요."),
  word("invest", "compound", "⛄", "복리", "compound interest", "이자에도 다시 이자가 붙는 것", "눈덩이처럼, 작년에 붙은 이자까지 합친 돈에 올해 이자가 또 붙어요."),
  word("invest", "share", "🍰", "주식", "stock", "회사의 주인 자격을 잘게 나눈 조각", "회사를 백만 조각으로 나눈 것 가운데 열 조각을 사서 작은 주인이 됐어요."),
  word("invest", "bond", "📜", "채권", "bond", "나라나 회사가 돈을 빌리며 써 주는 증서", "나라가 다리를 지을 돈을 빌리면서, 3년 뒤 이자와 함께 갚겠다고 써 줬어요."),
  word("invest", "spread", "🥚", "분산 투자", "diversification", "여러 곳에 나누어 담아 한꺼번에 잃지 않게 하는 것", "달걀을 한 바구니에 모두 담지 않았어요."),
  word("invest", "emergency", "☂️", "비상금", "emergency fund", "갑자기 쓸 일에 대비해 따로 두는 돈", "냉장고가 갑자기 고장 났지만 따로 모아 둔 돈으로 바로 샀어요."),
  word("country", "inflation", "🎈", "인플레이션", "inflation", "물건값이 전체적으로 계속 오르는 것", "과자도 버스비도 해마다 올라서, 같은 만 원으로 사는 것이 줄었어요."),
  word("country", "tax", "🏛️", "세금", "tax", "나라 살림에 쓰려고 국민이 함께 내는 돈", "도로와 소방서, 학교를 만들고 꾸리는 데 모두가 조금씩 내요."),
  word("country", "rate", "💱", "환율", "exchange rate", "우리 돈과 다른 나라 돈을 바꾸는 비율", "작년에는 1달러가 1,300원이었는데 올해는 1,400원이에요."),
  word("country", "trade", "🚢", "무역", "trade", "나라와 나라가 물건과 서비스를 사고파는 것", "우리나라는 배와 반도체를 팔고 석유와 바나나를 사 와요."),
  word("country", "gdp", "📊", "국내총생산", "GDP", "한 나라 안에서 일정 기간에 새로 만든 것의 값을 모두 더한 것", "한 해 동안 나라 안에서 새로 만든 물건과 서비스의 값을 전부 더했어요."),
  word("country", "base", "🎚️", "기준금리", "base rate", "중앙은행이 정하는, 여러 이자의 바탕이 되는 이자율", "한국은행이 이것을 올리자 예금 이자와 대출 이자도 따라 올랐어요."),
];
export const wordOf = (id: string) => WORDS.find((w) => w.id === id);

/** Pairs that one scene could both fit, so they are never offered side by side. */
const CLOSE = [["credit", "loan"], ["interest", "compound"], ["cost", "spend"], ["profit", "income"], ["inflation", "rate"], ["base", "interest"], ["scarce", "demand"], ["choice", "spend"], ["budget", "emergency"], ["budget", "spend"], ["loan", "bond"], ["supply", "trade"]];
const close = (a: string, b: string) => CLOSE.some((p) => p.includes(a) && p.includes(b));
export type WordQuestion = { word: EconWord; options: string[] };
export const ROUND = { words: 6, safe: 5 } as const;

/** Words not collected yet come first. The right answer is the first option. */
export function newWordRound(have: string[], rnd: () => number = Math.random): WordQuestion[] {
  const fresh = shuffle(WORDS.filter((w) => !have.includes(w.id)), rnd);
  const known = shuffle(WORDS.filter((w) => have.includes(w.id)), rnd);
  return [...fresh, ...known].slice(0, ROUND.words).map((w) => {
    const others = shuffle(WORDS.filter((o) => o.id !== w.id && !close(o.id, w.id)), rnd);
    return { word: w, options: [w.ko, ...others.slice(0, 3).map((o) => o.ko)] };
  });
}

export type SafeQ = { emoji: string; q: string; options: string[]; why: string };
/** The first option is the right one. */
export const SAFE: SafeQ[] = [
  { emoji: "📞", q: "검찰이라며 “계좌가 범죄에 쓰였으니 안전한 계좌로 돈을 옮기세요”라고 전화가 왔어요.", options: ["끊고 112에 직접 물어봐요", "시키는 대로 돈을 옮겨요", "계좌 번호만 먼저 알려 줘요"], why: "경찰이나 검찰, 금융감독원은 전화로 돈을 옮기라고 하지 않아요. 끊은 뒤 내가 직접 번호를 눌러 확인해요." },
  { emoji: "📩", q: "“택배 주소가 틀렸어요. 여기를 눌러 고치세요”라는 문자가 왔어요.", options: ["누르지 않고 택배 회사 앱에서 확인해요", "얼른 눌러서 주소를 고쳐요", "가족에게도 보내 줘요"], why: "문자 속 주소를 누르면 나쁜 앱이 깔릴 수 있어요. 늘 쓰던 앱이나 공식 누리집을 직접 열어 확인해요." },
  { emoji: "🚀", q: "모르는 사람이 “원금 보장, 한 달에 30% 수익”이라며 투자방에 초대했어요.", options: ["사기로 보고 나와요", "조금만 넣어 봐요", "친구와 함께 들어가요"], why: "높은 수익과 원금 보장을 함께 약속하는 투자는 없어요. 처음에 조금 돌려주는 것도 더 큰돈을 넣게 하려는 속임수예요." },
  { emoji: "👪", q: "“엄마, 폰이 고장 나서 이 번호로 연락해. 급하게 돈 좀 보내 줘”라는 메시지가 왔어요.", options: ["원래 번호로 직접 전화해 봐요", "급하다니 바로 보내요", "신분증 사진을 보내 줘요"], why: "가족인 척하는 사기예요. 목소리도 AI로 흉내 낼 수 있으니, 끊고 원래 알던 번호로 다시 걸어요." },
  { emoji: "🏦", q: "은행이 문을 닫아도 나라의 제도로 지켜 주는 예금은 얼마까지일까요?", options: ["한 금융회사에서 이자까지 합쳐 1억 원", "넣은 돈 전부", "지켜 주는 돈은 없어요"], why: "예금자 보호 제도예요. 2025년 9월부터 5천만 원에서 1억 원으로 늘었어요. 펀드나 주식처럼 오르내리는 투자는 보호되지 않아요." },
  { emoji: "🆘", q: "속아서 돈을 보낸 것을 방금 알았어요. 가장 먼저 할 일은?", options: ["112나 은행에 바로 전화해 지급 정지를 부탁해요", "상대에게 돌려 달라고 계속 말해요", "부끄러우니 혼자 알아봐요"], why: "돈이 빠져나가기 전에 계좌를 멈추는 것이 먼저라 한시가 급해요. 피해를 되돌리는 절차는 금융감독원 1332에서 알려 줘요." },
  { emoji: "🪪", q: "“통장을 빌려주면 한 달에 100만 원을 드려요”라는 글을 봤어요.", options: ["절대 빌려주지 않아요", "안 쓰는 통장이니 빌려줘요", "비밀번호는 빼고 빌려줘요"], why: "내 통장이 사기에 쓰이면 나도 처벌받을 수 있어요. 통장과 카드는 가족이나 친구에게도 빌려주거나 팔지 않아요." },
  { emoji: "💸", q: "인터넷에서 “10만 원 빌리고 일주일 뒤 15만 원 갚기”라는 글을 봤어요.", options: ["불법이니 빌리지 않고 1332에 물어봐요", "5만 원이니까 괜찮아요", "두 곳에서 나누어 빌려요"], why: "우리나라에서 돈을 빌린 이자는 한 해에 20%를 넘을 수 없어요. 일주일에 50%는 훨씬 넘는 불법이에요." },
  { emoji: "🔐", q: "은행 직원이라며 문자로 온 인증번호 여섯 자리를 불러 달라고 해요.", options: ["알려 주지 않고 끊어요", "직원이니까 알려 줘요", "앞의 세 자리만 알려 줘요"], why: "인증번호는 내 통장의 열쇠예요. 진짜 직원은 비밀번호나 인증번호를 묻지 않아요." },
  { emoji: "🛍️", q: "중고 거래에서 판매자가 자기가 보낸 링크로 결제하라고 해요.", options: ["거래 앱 안의 안전 결제만 써요", "링크에서 바로 결제해요", "값을 깎아 주면 링크로 결제해요"], why: "판매자가 보낸 링크는 진짜처럼 꾸민 가짜 결제창일 수 있어요. 직접 만나거나 앱 안의 안전 결제를 써요." },
];
export const newSafeRound = (rnd: () => number = Math.random) => shuffle(SAFE, rnd).slice(0, ROUND.safe);

/** Saving up for something: how many weeks are left. */
export const weeksLeft = (price: number, saved: number, weekly: number) => (weekly > 0 ? Math.ceil(Math.max(0, price - saved) / weekly) : Infinity);
