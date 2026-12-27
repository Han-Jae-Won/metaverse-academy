import { shuffle } from "./cookRecipes";
import type { Question } from "./historyTrips";

/**
 * Broken relics to put back together in the history hall. The pictures are in components/ui/RelicArt.tsx.
 * No React and no stores here, so `npm test` can check the puzzle.
 */
export type RelicId = "pottery" | "crown" | "moonjar" | "bell" | "celadon" | "raingauge" | "dagger" | "sundial" | "jikji";
/** Pieces along one side. */
export type Size = 3 | 4 | 5;
export const SIZES: { n: Size; name: string; line: string }[] = [
  { n: 3, name: "새싹 복원사", line: "조각 9개" },
  { n: 4, name: "솜씨 복원사", line: "조각 16개" },
  { n: 5, name: "달인 복원사", line: "조각 25개" },
];

export type Relic = { id: RelicId; n: Size; name: string; en: string; when: string; where: string; facts: string[]; question: Question };

export const RELICS: Relic[] = [
  {
    id: "pottery",
    n: 3,
    name: "빗살무늬 토기",
    en: "a comb-pattern pot",
    when: "신석기 시대",
    where: "서울 암사동 등에서 나왔고, 국립중앙박물관에서 볼 수 있어요",
    facts: ["흙띠를 한 줄씩 쌓아 올려 빚고, 뾰족한 도구로 무늬를 새겼어요.", "음식을 담아 두거나 불에 끓일 때 썼어요."],
    question: { q: "이 토기의 이름은 왜 '빗살무늬'일까요?", options: ["빗으로 그은 듯한 줄무늬라서", "머리빗을 담아 두어서", "비가 올 때만 써서"], right: 0, why: "짧은 빗금이 촘촘히 이어져 빗살처럼 보여요." },
  },
  {
    id: "crown",
    n: 3,
    name: "천마총 금관",
    en: "a gold crown",
    when: "신라 · 5~6세기",
    where: "국립경주박물관 · 국보",
    facts: ["앞에는 나뭇가지 같은 장식 세 줄기, 뒤에는 사슴뿔 같은 장식 두 줄기가 서 있어요.", "금판에 굽은 옥과 동그란 금 조각을 달아서 움직이면 반짝거려요."],
    question: { q: "초록색 굽은 옥은 무엇처럼 생겼나요?", options: ["쉼표", "세모", "눈송이"], right: 0, why: "곱은옥(곡옥)이라고 불러요. 신라의 장신구에 많이 달았어요." },
  },
  {
    id: "moonjar",
    n: 3,
    name: "달항아리",
    en: "a moon jar",
    when: "조선 · 17세기 후반~18세기",
    where: "국립고궁박물관, 국립중앙박물관 등",
    facts: ["보름달처럼 크고 둥근 하얀 항아리예요.", "완벽한 동그라미가 아니라 살짝 기울고 찌그러진 모습이 매력이에요."],
    question: { q: "이렇게 큰 항아리를 어떻게 만들었을까요?", options: ["위와 아래를 따로 빚어 붙여서", "풍선처럼 불어서", "돌을 깎아서"], right: 0, why: "너무 커서 한 번에 빚기 어려웠어요. 가운데에 이어 붙인 자국이 남아 있기도 해요." },
  },
  {
    id: "bell",
    n: 4,
    name: "성덕대왕신종",
    en: "a great bronze bell",
    when: "통일 신라 · 771년",
    where: "국립경주박물관 · 국보",
    facts: ["높이가 3m를 넘는 커다란 종이에요. 에밀레종이라고도 불러요.", "경덕왕이 아버지 성덕왕을 기리려고 만들기 시작해 아들 혜공왕 때 완성했어요."],
    question: { q: "종의 몸에는 누가 새겨져 있을까요?", options: ["하늘을 나는 비천", "말 탄 장군", "춤추는 곰"], right: 0, why: "연꽃 위에 무릎을 꿇고 향로를 든 비천이 옷자락을 휘날려요." },
  },
  {
    id: "celadon",
    n: 4,
    name: "청자 상감운학문 매병",
    en: "a celadon vase with cranes",
    when: "고려",
    where: "간송미술관 · 국보",
    facts: ["맑은 비취색 병에 구름과 학을 흑백으로 새겨 넣었어요.", "운학문은 구름과 학 무늬라는 뜻이에요."],
    question: { q: "동그라미 안의 학은 어디로 날아갈까요?", options: ["하늘 위로", "땅 아래로", "모두 잠을 자요"], right: 0, why: "원 안의 학은 위로, 원 밖의 학은 아래로 날아요. 병을 돌리면 학이 노니는 것 같아요." },
  },
  {
    id: "raingauge",
    n: 4,
    name: "측우기",
    en: "a rain gauge",
    when: "조선 · 세종 때 처음, 남은 것은 1837년",
    where: "국립기상박물관 · 국보",
    facts: ["쇠나 청동으로 만든 통에 빗물을 받아 자로 깊이를 쟀어요.", "공주 충청감영에 있던 것이 하나 남아 있어요. 세 토막으로 나뉘어요."],
    question: { q: "통에 고인 빗물은 어떻게 쟀을까요?", options: ["자를 넣어 깊이를 쟀어요", "마셔 보고 맞혔어요", "냄새를 맡았어요"], right: 0, why: "어디서나 같은 크기의 통과 자를 쓰면 고을끼리 비교할 수 있어요. 과학적인 방법이에요." },
  },
  {
    id: "dagger",
    n: 5,
    name: "비파형 동검",
    en: "a bronze dagger",
    when: "청동기 시대",
    where: "국립중앙박물관 등",
    facts: ["옛 악기 비파를 닮은 칼이라서 붙은 이름이에요.", "고조선 문화와 관계가 깊은 유물로 보아요."],
    question: { q: "이 칼은 다른 나라 칼과 무엇이 달랐을까요?", options: ["칼날과 손잡이를 따로 만들어 끼웠어요", "나무로만 만들었어요", "접어서 주머니에 넣었어요"], right: 0, why: "따로 부어 만든 뒤 조립했어요. 중국식 칼과 다른 점이라 어느 문화의 물건인지 알 수 있어요." },
  },
  {
    id: "sundial",
    n: 5,
    name: "앙부일구",
    en: "a hemispherical sundial",
    when: "조선 · 1434년에 처음",
    where: "국립고궁박물관 등 (남은 것은 조선 후기에 만든 것)",
    facts: ["하늘을 보는 솥 모양의 해시계라는 뜻이에요.", "가로줄은 절기를, 세로줄은 시각을 알려 줘요. 달력과 시계를 한꺼번에 봐요."],
    question: { q: "세종 때 앙부일구에는 왜 글자 대신 동물을 그렸을까요?", options: ["글을 모르는 백성도 볼 수 있게", "동물원을 알리려고", "글자가 아직 없어서"], right: 0, why: "쥐, 소, 호랑이 같은 열두 동물로 시각을 나타냈어요. 길가에 두어 누구나 보게 했어요." },
  },
  {
    id: "jikji",
    n: 5,
    name: "직지",
    en: "the oldest book printed with metal type",
    when: "고려 · 1377년",
    where: "프랑스 국립도서관 (청주 흥덕사에서 인쇄)",
    facts: ["지금 남아 있는 금속 활자 책 가운데 세계에서 가장 오래됐어요.", "두 권 가운데 아래 권만 남았어요. 2001년에 세계기록유산이 되었어요."],
    question: { q: "직지는 구텐베르크 성서보다 얼마나 먼저 나왔을까요?", options: ["78년", "7일", "7,800년"], right: 0, why: "직지는 1377년, 구텐베르크 성서는 1455년 무렵이에요." },
  },
];

export const relicOf = (id: string) => RELICS.find((r) => r.id === id);

/** `order[cell]` is the piece lying there; it is whole when every piece lies in its own cell. */
export function newPieces(n: Size, rnd?: () => number): number[] {
  const whole = Array.from({ length: n * n }, (_, i) => i);
  for (;;) {
    const order = shuffle(whole, rnd);
    // hardly anything in place yet, so there is something to do
    if (order.filter((p, i) => p === i).length <= 1) return order;
  }
}
export const isWhole = (order: number[]) => order.every((p, i) => p === i);
export function swapped(order: number[], a: number, b: number) {
  const out = [...order];
  [out[a], out[b]] = [out[b], out[a]];
  return out;
}
/** A swap that puts neither piece where it belongs is a slip. */
export const relicStars = (slips: number, n: Size) => (slips <= n ? 3 : slips <= n * 3 ? 2 : 1);
