/**
 * Themed walks: three landmarks that belong together. A walk is finished when all three have a passport stamp,
 * so places stamped before walks existed count as well. To add a walk, add it here; `npm test` checks the ids.
 */
export type Walk = {
  /** Saved with the account, so never change it. */
  id: string;
  name: string;
  emoji: string;
  intro: string;
  /** Landmark ids in walking order, each with something to look for. */
  stops: { id: string; look: string }[];
};

/** For the stamp of a finished walk, once per walk. */
export const WALK_REWARD = 30;

export const WALKS: Walk[] = [
  {
    id: "korea",
    name: "우리나라 옛길",
    emoji: "🏯",
    intro: "조선의 궁궐에서 신라의 천문대와 절까지, 옛사람들의 솜씨를 만나요.",
    stops: [
      { id: "gyeongbok", look: "조선의 첫 번째 궁궐이에요. 지붕 끝이 어떻게 올라가 있는지 보세요." },
      { id: "cheomseongdae", look: "별을 보던 곳이에요. 어디로 드나들었을지 상상해 보세요." },
      { id: "bulguksa", look: "마주 선 두 탑, 석가탑과 다보탑을 떠올리며 둘러보세요." },
    ],
  },
  {
    id: "paris",
    name: "파리의 하루",
    emoji: "🥐",
    intro: "탑, 미술관, 큰길을 하루에 돌아봐요. 세 곳 모두 파리에 있어요.",
    stops: [
      { id: "eiffel", look: "철로 만든 탑이에요. 아래에서 위로 갈수록 어떻게 좁아지나요?" },
      { id: "louvre", look: "미술관으로 들어가는 유리 피라미드를 찾아보세요." },
      { id: "arc", look: "큰길 12개가 모이는 곳이에요. 문 앞뒤를 둘러보세요." },
    ],
  },
  {
    id: "towers",
    name: "하늘 높이 탑 구경",
    emoji: "🗼",
    intro: "빨간 탑, 기울어진 탑, 아주 높은 탑. 생김새를 견줘 봐요.",
    stops: [
      { id: "tokyotower", look: "에펠탑을 본떠 만든 탑이에요. 무엇이 닮았고 무엇이 다른가요?" },
      { id: "pisa", look: "얼마나 기울었는지 옆으로 돌아가서 보세요." },
      { id: "cntower", look: "553m나 되는 탑이에요. 전망대가 어디쯤 있는지 찾아보세요." },
    ],
  },
  {
    id: "waterfalls",
    name: "세계의 큰 폭포",
    emoji: "💦",
    intro: "세 대륙을 건너며 어마어마한 물줄기를 만나요.",
    stops: [
      { id: "niagara", look: "미국과 캐나다 사이로 물이 떨어져요. 국경을 넘는 폭포예요." },
      { id: "iguazu", look: "폭포가 한 줄기가 아니에요. 여러 갈래로 떨어지는 모습을 보세요." },
      { id: "victoriafalls", look: "‘천둥 치는 연기’라는 이름이 왜 붙었을지 생각해 보세요." },
    ],
  },
  {
    id: "stones",
    name: "수수께끼 돌 탐험",
    emoji: "🗿",
    intro: "큰 돌을 옛날 사람들은 어떻게 옮겼을까요? 탐험가가 되어 봐요.",
    stops: [
      { id: "stonehenge", look: "돌들이 어떤 모양으로 서 있는지 한 바퀴 돌아보세요." },
      { id: "moai", look: "석상의 얼굴을 자세히 보세요. 코와 귀가 어떻게 생겼나요?" },
      { id: "sphinx", look: "얼굴은 사람, 몸은 무엇일까요?" },
    ],
  },
  {
    id: "wildlife",
    name: "동물과 바다 친구들",
    emoji: "🐢",
    intro: "초원, 섬, 산호초에 사는 동물들의 집을 찾아가요.",
    stops: [
      { id: "serengeti", look: "사자, 코끼리, 기린이 함께 사는 넓은 초원이에요." },
      { id: "galapagos", look: "100살 넘게 사는 코끼리거북의 섬이에요." },
      { id: "barrierreef", look: "물고기 1,500종이 사는 산호초예요. 색이 몇 가지나 보이나요?" },
    ],
  },
];

export const walkWith = (landmarkId: string) => WALKS.find((w) => w.stops.some((s) => s.id === landmarkId));
export const walkCount = (w: Walk, stamps: string[]) => w.stops.filter((s) => stamps.includes(s.id)).length;
export const walkComplete = (w: Walk, stamps: string[]) => walkCount(w, stamps) === w.stops.length;
/** The next place without a stamp, starting after `from` when you stand at one of the stops. */
export function nextStop(w: Walk, stamps: string[], from?: string) {
  const at = w.stops.findIndex((s) => s.id === from) + 1;
  return [...w.stops.slice(at), ...w.stops.slice(0, at)].find((s) => !stamps.includes(s.id) && s.id !== from) ?? null;
}
