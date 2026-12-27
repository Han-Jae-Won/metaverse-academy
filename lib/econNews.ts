import type { NewsWord } from "./newsRounds";

/** Words that economy headlines use every day, said simply. `find` is how headlines write them. */
const word = (ko: string, en: string, find: RegExp, mean: string): NewsWord => ({ ko, en, find, mean });
export const ECON_NEWS_WORDS: NewsWord[] = [
  word("환율", "exchange rate", /환율/, "우리 돈과 다른 나라 돈을 바꾸는 비율"),
  word("기준금리", "base rate", /기준\s?금리/, "중앙은행이 정하는, 여러 이자의 바탕이 되는 이자율"),
  word("금리", "interest rate", /(?<!기준\s?)금리/, "돈을 빌리거나 맡길 때 붙는 이자의 비율"),
  word("물가", "prices", /물가/, "여러 물건과 서비스 값을 모아 본 전체 수준"),
  word("수출", "export", /수출/, "우리나라 물건을 다른 나라에 파는 것"),
  word("관세", "tariff", /관세/, "다른 나라에서 들어오는 물건에 붙는 세금"),
  word("코스피", "KOSPI", /코스피/, "우리나라 큰 주식 시장의 주가가 전체로 얼마나 오르내렸는지 보여 주는 숫자"),
  word("주가", "stock price", /(?<!물)주가/, "회사의 주인 자격을 잘게 나눈 조각 하나의 값"),
  word("대출", "loan", /대출/, "이자를 내기로 하고 돈을 빌리는 것"),
  word("예금", "deposit", /예금/, "은행에 돈을 맡기는 것"),
  word("매출", "sales", /매출/, "물건이나 서비스를 팔아 받은 돈 전부"),
  word("영업이익", "operating profit", /영업\s?이익|영업익/, "판 돈에서 만들고 파는 데 든 돈을 뺀 것"),
  word("적자", "deficit", /적자/, "들어온 돈보다 나간 돈이 많은 것"),
  word("흑자", "surplus", /흑자/, "나간 돈보다 들어온 돈이 많은 것"),
  word("배당", "dividend", /배당/, "회사가 번 돈의 일부를 주주에게 나누어 주는 것"),
  word("채권", "bond", /채권/, "나라나 회사가 돈을 빌리며 언제 얼마를 갚겠다고 써 준 증서"),
  word("일자리", "jobs", /일자리/, "돈을 벌며 일할 수 있는 자리"),
  word("소상공인", "small business owner", /소상공인/, "일하는 사람이 몇 명 안 되는 작은 가게나 공장의 주인"),
];
