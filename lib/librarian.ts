import { shuffle, type Rnd } from "./cookRecipes";

/**
 * The librarian's room: which shelf a book belongs on, how call numbers are ordered, and how to find things out.
 * The numbers are those of the Korean Decimal Classification (KDC), which public and school libraries in Korea use.
 */
export type DeskId = "shelve" | "order" | "search";
export const ROUND: Record<DeskId, number> = { shelve: 8, order: 5, search: 6 };

export type Klass = { n: number; ko: string; line: string; color: string };
/** The ten main classes. */
export const CLASSES: Klass[] = [
  { n: 0, ko: "총류", line: "백과사전, 컴퓨터", color: "#5b6470" },
  { n: 100, ko: "철학", line: "생각, 마음", color: "#7a4f9a" },
  { n: 200, ko: "종교", line: "여러 종교, 신화", color: "#8a5a14" },
  { n: 300, ko: "사회과학", line: "경제, 법, 교육, 풍속", color: "#a8431f" },
  { n: 400, ko: "자연과학", line: "수학, 별, 동물, 식물", color: "#2f7a45" },
  { n: 500, ko: "기술과학", line: "의학, 농사, 기계, 요리", color: "#1f6b8a" },
  { n: 600, ko: "예술", line: "미술, 음악, 운동", color: "#b0356a" },
  { n: 700, ko: "언어", line: "우리말, 외국어", color: "#3a55a5" },
  { n: 800, ko: "문학", line: "시, 소설, 동화", color: "#96322f" },
  { n: 900, ko: "역사", line: "역사, 지리, 위인", color: "#6b5a1e" },
];
export const label = (n: number) => String(n).padStart(3, "0");
export const classOf = (n: number) => CLASSES.find((c) => c.n === n)!;

export type ShelveBook = { title: string; about: string; n: number; /** Number of the smaller group it stands in. */ at: string; why: string };
/** Made-up books, so no real one is judged by a line about it. */
export const BOOKS_TO_SHELVE: ShelveBook[] = [
  { title: "우리 집 어린이 백과사전", about: "세상의 온갖 지식을 가나다순으로 모은 책", n: 0, at: "030", why: "여러 분야를 한꺼번에 다루는 백과사전은 총류에 꽂아요." },
  { title: "컴퓨터는 어떻게 생각할까", about: "컴퓨터가 일하는 방법을 알려 주는 책", n: 0, at: "004", why: "컴퓨터 과학은 총류의 004번이에요." },
  { title: "나는 왜 화가 날까", about: "내 마음을 들여다보는 심리학 책", n: 100, at: "180", why: "마음을 연구하는 심리학은 철학 칸의 180번대예요." },
  { title: "처음 만나는 철학자들", about: "‘잘 산다는 것은 무엇일까’를 묻는 책", n: 100, at: "100", why: "생각하는 방법과 삶의 뜻을 묻는 책은 철학이에요." },
  { title: "절과 성당과 모스크", about: "여러 종교가 무엇을 믿는지 견주어 보는 책", n: 200, at: "200", why: "여러 종교를 다루는 책은 종교 칸에 있어요." },
  { title: "용돈으로 배우는 경제", about: "돈을 벌고 쓰고 모으는 이야기", n: 300, at: "320", why: "경제는 사회과학의 320번대예요." },
  { title: "설날과 추석 이야기", about: "명절에 하는 일과 옛 풍속을 알려 주는 책", n: 300, at: "380", why: "풍속과 민속은 역사가 아니라 사회과학의 380번대예요." },
  { title: "수학이 좋아지는 퍼즐", about: "도형과 수를 가지고 노는 책", n: 400, at: "410", why: "수학은 자연과학의 410번대예요." },
  { title: "고래는 왜 노래할까", about: "바다에 사는 고래의 생활을 관찰한 책", n: 400, at: "490", why: "동물학은 자연과학의 490번대예요. ‘노래’라는 말만 보고 예술에 꽂지 않게 조심해요." },
  { title: "별자리를 찾는 밤", about: "계절마다 보이는 별과 행성을 알려 주는 책", n: 400, at: "440", why: "하늘의 별을 연구하는 천문학은 자연과학의 440번대예요." },
  { title: "오늘은 내가 요리사", about: "김밥부터 카레까지 만드는 법을 담은 책", n: 500, at: "590", why: "요리는 생활에 쓰는 기술이라 기술과학의 590번대예요." },
  { title: "우리 몸이 아플 때", about: "감기와 배탈, 병원에서 하는 일을 알려 주는 책", n: 500, at: "510", why: "의학은 기술과학의 510번대예요." },
  { title: "베란다 텃밭 가꾸기", about: "상추와 방울토마토를 심고 거두는 법", n: 500, at: "520", why: "식물을 연구하면 자연과학이지만, 길러서 거두는 농사는 기술과학의 520번대예요." },
  { title: "피아노가 들려주는 이야기", about: "유명한 곡과 작곡가를 소개하는 책", n: 600, at: "670", why: "음악은 예술의 670번대예요." },
  { title: "축구를 더 재미있게 보는 법", about: "축구 규칙과 작전을 그림으로 설명한 책", n: 600, at: "690", why: "운동과 놀이는 예술의 690번대예요." },
  { title: "하루 한 문장 영어", about: "매일 한 문장씩 익히는 영어책", n: 700, at: "740", why: "영어는 언어의 740번대예요. 영어로 쓴 소설이라면 문학에 있어요." },
  { title: "헷갈리는 맞춤법", about: "‘되’와 ‘돼’처럼 자주 틀리는 우리말을 모은 책", n: 700, at: "710", why: "한국어는 언어의 710번대예요." },
  { title: "비밀의 다락방", about: "다락방에서 다른 세계로 떠나는 우리나라 장편 동화", n: 800, at: "810", why: "우리나라 작가의 이야기는 문학의 810번대예요." },
  { title: "바람이 쓴 시", about: "바람과 계절을 노래한 시집", n: 800, at: "810", why: "‘바람’이 나와도 과학책이 아니에요. 시는 문학이에요." },
  { title: "조선 시대로 떠나는 여행", about: "조선에 어떤 일이 있었는지 차례대로 알려 주는 책", n: 900, at: "910", why: "우리나라 역사는 역사의 910번대예요." },
  { title: "세계 지도로 보는 나라들", about: "나라마다 산과 강, 도시가 어디 있는지 보여 주는 책", n: 900, at: "980", why: "지리는 역사 칸의 980번대에 있어요." },
];

export type ShelveQuestion = { book: ShelveBook; options: Klass[] };
/** Different shelves in one round as far as possible, with four to choose from. */
export function newShelveRound(rnd: Rnd = Math.random): ShelveQuestion[] {
  const seen = new Set<number>();
  const mixed = shuffle(BOOKS_TO_SHELVE, rnd);
  const first = mixed.filter((b) => !seen.has(b.n) && !!seen.add(b.n));
  return first.slice(0, ROUND.shelve).map((book) => ({
    book,
    options: [classOf(book.n), ...shuffle(CLASSES.filter((c) => c.n !== book.n), rnd).slice(0, 3)].sort((a, b) => a.n - b.n),
  }));
}

/** Spine labels in the right order. Each set has one thing that is easy to get wrong. */
export type OrderSet = { labels: [string, string, string, string]; tip: string };
export const ORDER_SETS: OrderSet[] = [
  { labels: ["030", "410", "594", "813"], tip: "먼저 앞의 세 자리 수를 작은 것부터 봐요." },
  { labels: ["180", "320", "670", "980"], tip: "먼저 앞의 세 자리 수를 작은 것부터 봐요." },
  { labels: ["004", "040", "400", "440"], tip: "004는 4, 040은 40이에요. 맨 앞의 0도 자리를 지켜요." },
  { labels: ["490", "491", "495", "499"], tip: "앞의 두 자리가 같으면 셋째 자리를 견주어요." },
  { labels: ["813.5", "813.6", "813.7", "814"], tip: "813.7은 814보다 작아요. 소수점 앞부터 견주어요." },
  { labels: ["491.42", "491.5", "491.58", "491.6"], tip: "소수예요! 42가 5보다 커 보여도 0.42는 0.5보다 작아요." },
  { labels: ["740.7", "740.71", "740.8", "741"], tip: "740.7 바로 뒤에 740.71이 와요. 소수는 한 자리씩 견주어요." },
  { labels: ["911.05", "911.1", "911.15", "911.2"], tip: "0.05는 0.1보다 작아요. 소수점 바로 뒤의 0을 잘 봐요." },
  { labels: ["813.8 강", "813.8 김", "813.8 박", "813.8 이"], tip: "번호가 같으면 지은이 기호를 가나다순으로 견주어요." },
  { labels: ["598.1 나", "598.1 마", "598.1 사", "598.1 하"], tip: "번호가 같으면 뒤의 글자를 가나다순으로 견주어요." },
  { labels: ["813.7 이", "813.8 가", "813.8 나", "814 가"], tip: "숫자가 먼저, 글자는 그다음이에요." },
];
const parts = (l: string): [number, string] => [parseFloat(l), l.split(" ")[1] ?? ""];
export const compareLabels = (a: string, b: string) => {
  const [an, at] = parts(a);
  const [bn, bt] = parts(b);
  return an - bn || at.localeCompare(bt, "ko");
};
export type OrderQuestion = { set: OrderSet; shown: string[] };
/** One easy start, then the ones with a catch. Never shown already in order. */
export function newOrderRound(rnd: Rnd = Math.random): OrderQuestion[] {
  const [easy, hard] = [ORDER_SETS.slice(0, 2), ORDER_SETS.slice(2)];
  return [shuffle(easy, rnd)[0], ...shuffle(hard, rnd).slice(0, ROUND.order - 1)].map((set) => {
    const shown = shuffle(set.labels, rnd);
    return { set, shown: shown.every((l, i) => l === set.labels[i]) ? [...shown.slice(1), shown[0]] : shown };
  });
}

export type SearchQuestion = { emoji: string; q: string; options: [string, string, string, string]; why: string };
/** Option 0 is the right one. */
export const SEARCHES: SearchQuestion[] = [
  { emoji: "📑", q: "책에 어떤 내용이 어떤 순서로 들어 있는지 알고 싶어요. 어디를 볼까요?", options: ["앞쪽의 차례", "뒤표지의 가격", "맨 뒤의 찾아보기", "책등의 제목"], why: "차례는 장의 제목과 쪽수를 순서대로 보여 줘요." },
  { emoji: "🔎", q: "두꺼운 공룡책에서 ‘깃털’이 나오는 쪽만 빨리 찾고 싶어요.", options: ["뒤쪽의 찾아보기(색인)", "앞표지", "지은이 소개", "처음부터 한 장씩"], why: "찾아보기에는 낱말과 그 낱말이 나오는 쪽수가 가나다순으로 있어요." },
  { emoji: "📅", q: "이 과학책이 언제 나왔는지 알고 싶어요. 어디에 적혀 있을까요?", options: ["판권면", "차례", "첫 문장", "찾아보기"], why: "판권면에는 펴낸 날, 펴낸 곳, 지은이가 적혀 있어요. 책의 맨 앞이나 맨 뒤에 있어요." },
  { emoji: "⌨️", q: "‘우리 동네 길고양이는 겨울에 어떻게 지낼까?’를 검색해요. 어떤 말이 좋을까요?", options: ["길고양이 겨울나기", "우리 동네", "어떻게 지낼까", "고양이"], why: "꼭 필요한 낱말 두세 개만 골라야 해요. ‘고양이’ 하나만 치면 너무 많이 나와요." },
  { emoji: "😮", q: "검색 결과가 하나도 없어요. 먼저 무엇을 해 볼까요?", options: ["낱말을 줄이거나 비슷한말로 바꿔요", "같은 말을 여러 번 다시 쳐요", "책이 없다고 생각하고 그만둬요", "문장을 더 길게 써요"], why: "‘강아지’를 ‘개’로, 긴 문장을 짧은 낱말로 바꾸면 찾을 때가 많아요." },
  { emoji: "✍️", q: "책에서 읽은 문장을 발표 자료에 그대로 옮겨 쓰려고 해요. 무엇이 꼭 필요할까요?", options: ["지은이와 책 이름을 밝혀요", "글씨를 예쁘게 써요", "내가 쓴 것처럼 써요", "문장을 거꾸로 써요"], why: "남의 글을 옮길 때는 따옴표로 묶고 어디에서 가져왔는지 밝혀요." },
  { emoji: "⚖️", q: "같은 사건을 두 책이 다르게 말해요. 어떻게 하면 좋을까요?", options: ["다른 자료를 더 찾아 견주어 봐요", "더 두꺼운 책을 믿어요", "표지가 예쁜 책을 믿어요", "먼저 읽은 책을 믿어요"], why: "누가 언제 썼는지 보고, 또 다른 자료와 견주면 믿을 만한지 알 수 있어요." },
  { emoji: "🏷️", q: "청구기호 ‘813.8 김’이 붙은 책을 찾아요. 먼저 어느 책장으로 갈까요?", options: ["800번 문학 책장", "김씨 이름이 붙은 책장", "300번 사회과학 책장", "아무 책장이나"], why: "앞의 숫자가 책장을, 뒤의 글자가 그 안의 자리를 알려 줘요." },
  { emoji: "🙋", q: "공룡 숙제를 하는데 어떤 책이 좋은지 모르겠어요. 누구에게 물어보면 가장 좋을까요?", options: ["도서관 사서", "옆자리 아무나", "서점 광고", "책 뒤의 추천 글"], why: "사서는 자료 찾기를 돕는 전문가예요. 무엇을 왜 찾는지 말하면 더 잘 도와줘요." },
  { emoji: "🏙️", q: "우리 도서관에 없는 책을 꼭 읽고 싶어요. 어떤 방법이 있을까요?", options: ["희망 도서를 신청하거나 다른 도서관에서 빌려 와요", "읽는 것을 포기해요", "표지만 찾아봐요", "불법으로 올린 파일을 받아요"], why: "많은 도서관이 희망 도서 신청과, 도서관끼리 책을 빌려주는 상호대차를 해요." },
  { emoji: "🔖", q: "읽던 책을 덮어야 해요. 책을 아끼는 방법은 무엇일까요?", options: ["책갈피를 끼워요", "책장 귀퉁이를 접어요", "책을 펼쳐서 엎어 둬요", "펜으로 표시해요"], why: "여럿이 함께 보는 책이니 접거나 쓰지 않고 책갈피를 끼워요." },
  { emoji: "📖", q: "이번 주에 문을 여는 우리 동네 행사를 알고 싶어요. 어떤 자료가 가장 알맞을까요?", options: ["동네 누리집의 새 소식", "10년 전 백과사전", "역사책", "국어사전"], why: "자주 바뀌는 정보는 최근에 고친 자료에서 찾고, 날짜를 꼭 확인해요." },
];
export const newSearchRound = (rnd: Rnd = Math.random) => shuffle(SEARCHES, rnd).slice(0, ROUND.search);
