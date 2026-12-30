import type { Vec2 } from "./world/map";

/**
 * Dinosaur Island (공룡섬): paleontology species catalog, island terrain landmarks,
 * safe observation overlooks, collision solids, and sandstone fossil excavation rules.
 * Pure TypeScript with no Three.js or DOM imports so `npm test` can verify every rule.
 */
export const DINO_CENTER: Vec2 = [340, -280];
export const VOLCANO_POS: Vec2 = [358, -328];
export const VOLCANO_RADIUS = 13.5;
export const LAGOON_POS: Vec2 = [336, -284];
export const LAGOON_RADIUS = 11.2;
export const DINO_CAMP_POS: Vec2 = [314, -256];
export const FOSSIL_ENTRY: Vec2 = [317.2, -253.6];
export const DINOBOOK_ENTRY: Vec2 = [310.8, -258.4];
/** Arrival point on Dinosaur Island when travelling directly from the travel menu. */
export const DINO_ARRIVAL: Vec2 = [308, -250];

export const DINO_REWARD = 12;
export const DINO_COMPLETE_REWARD = 80;
export const FOSSIL_REWARD = 10;
export const FOSSIL_FIRST_BONUS = 5;
export const FOSSIL_COMPLETE_REWARD = 60;
export const PAID_FOSSIL_DIGS = 5;

export type DinoId =
  | "trex"
  | "triceratops"
  | "brachio"
  | "stego"
  | "raptor"
  | "ankylo"
  | "spino"
  | "pteranodon"
  | "parasauro"
  | "pachy"
  | "gallimimus"
  | "therizino"
  | "allosaurus"
  | "carnotaurus"
  | "dilophosaurus"
  | "diplodocus"
  | "styraco";

export type Dinosaur = {
  id: DinoId;
  name: string;
  en: string;
  latin: string;
  emoji: string;
  era: string;
  diet: "육식" | "초식" | "어식·육식" | "잡식";
  size: string;
  /** Center of its roaming territory on Dinosaur Island. */
  home: Vec2;
  /** Radius of its natural roaming range. */
  roam: number;
  /** Wooden expedition observation deck where players stand to study it safely. */
  view: Vec2;
  facts: string[];
  sentences: { en: string; ko: string }[];
  quiz: { q: string; choices: string[]; answer: number };
};

export const DINOSAURS: Dinosaur[] = [
  {
    id: "trex",
    name: "티라노사우루스",
    en: "Tyrannosaurus rex",
    latin: "Tyrannosaurus rex",
    emoji: "🦖",
    era: "백악기 후기 (약 6,800만~6,600만 년 전)",
    diet: "육식",
    size: "길이 약 12.5m · 무게 약 8.5톤",
    home: [384, -314],
    roam: 6.5,
    view: [373.5, -306.5],
    facts: [
      "두개골 길이만 1.5m에 달하며, 눈이 앞을 향해 입체적으로 거리를 재어 볼 수 있었어요.",
      "바나나만 한 톱니 모양 이빨로 뼈까지 부술 만큼 지구 역사상 가장 강한 턱 힘을 가졌어요.",
      "무거운 머리와 몸통의 균형을 맞추기 위해 근육질의 긴 꼬리를 수평으로 뻗고 걸었어요.",
    ],
    sentences: [
      { en: "Tyrannosaurus rex had massive jaws and keen binocular vision.", ko: "티라노사우루스는 거대한 턱과 예리한 입체 시력을 가졌어요." },
      { en: "Its long muscular tail balanced its heavy skull.", ko: "길고 근육질인 꼬리가 무거운 두개골의 균형을 잡아 주었어요." },
    ],
    quiz: {
      q: "티라노사우루스가 무거운 머리의 균형을 잡을 수 있었던 비결은 무엇일까요?",
      choices: ["수평으로 뻗은 긴 근육질 꼬리", "등에 달린 거대한 부채꼴 골판", "날개처럼 펼쳐지는 앞다리 막"],
      answer: 0,
    },
  },
  {
    id: "triceratops",
    name: "트리케라톱스",
    en: "Triceratops",
    latin: "Triceratops horridus",
    emoji: "🦏",
    era: "백악기 후기 (약 6,800만~6,600만 년 전)",
    diet: "초식",
    size: "길이 약 9m · 무게 약 9톤",
    home: [338, -246],
    roam: 5.8,
    view: [330, -253],
    facts: [
      "이름은 '세 개의 뿔이 달린 얼굴'이라는 뜻으로, 눈 위 긴 뿔 두 개와 코 위 짧은 뿔이 있어요.",
      "머리 뒤의 넓은 뼈 프릴(목 방패)은 목을 보호하고 무리끼리 신호를 보내는 역할을 했어요.",
      "앵무새 부리처럼 단단한 입과 수백 개의 이빨로 질긴 양치식물과 소철을 잘라 먹었어요.",
    ],
    sentences: [
      { en: "Triceratops had three horns and a wide bony frill.", ko: "트리케라톱스는 세 개의 뿔과 넓은 뼈 프릴을 가졌어요." },
      { en: "It used its strong beak to clip tough plants.", ko: "튼튼한 부리로 질긴 식물을 잘라 먹었어요." },
    ],
    quiz: {
      q: "'트리케라톱스(Triceratops)'라는 이름에 담긴 뜻은 무엇일까요?",
      choices: ["지붕이 달린 도마뱀", "세 개의 뿔이 달린 얼굴", "팔이 긴 도마뱀"],
      answer: 1,
    },
  },
  {
    id: "brachio",
    name: "브라키오사우루스",
    en: "Brachiosaurus",
    latin: "Brachiosaurus altithorax",
    emoji: "🦕",
    era: "쥐라기 후기 (약 1억 5,400만~1억 5,000만 년 전)",
    diet: "초식",
    size: "길이 약 22m · 높이 약 13m",
    home: [316, -296],
    roam: 5.8,
    view: [313, -285.5],
    facts: [
      "대부분의 공룡과 달리 앞다리가 뒷다리보다 길어서 기린처럼 어깨가 높게 솟아 있어요.",
      "기둥처럼 곧은 네 다리로 엄청난 몸무게를 지탱하며 높은 침엽수 꼭대기 잎을 뜯어 먹었어요.",
      "정수리 앞쪽에 돔처럼 볼록 솟은 콧구멍 뼈가 있어 멀리서도 한눈에 구별할 수 있어요.",
    ],
    sentences: [
      { en: "Brachiosaurus had longer front legs than hind legs.", ko: "브라키오사우루스는 앞다리가 뒷다리보다 더 길었어요." },
      { en: "Its tall neck reached the tops of ancient conifers.", ko: "높은 목으로 고대 침엽수 꼭대기까지 닿았어요." },
    ],
    quiz: {
      q: "브라키오사우루스의 체형에서 다른 공룡과 구별되는 가장 큰 특징은 무엇일까요?",
      choices: ["앞다리가 뒷다리보다 길어 어깨가 높다", "뒷다리 발가락에 갈고리 발톱이 있다", "꼬리 끝에 무거운 뼈 곤봉이 달렸다"],
      answer: 0,
    },
  },
  {
    id: "stego",
    name: "스테고사우루스",
    en: "Stegosaurus",
    latin: "Stegosaurus stenops",
    emoji: "🌿",
    era: "쥐라기 후기 (약 1억 5,500만~1억 5,000만 년 전)",
    diet: "초식",
    size: "길이 약 9m · 무게 약 5톤",
    home: [372, -254],
    roam: 5.6,
    view: [362.5, -258.5],
    facts: [
      "등 위로 오각형 모양의 큼직한 골판 17장이 지그재그 두 줄로 솟아 있어요.",
      "골판 속에는 혈관이 촘촘히 지나가 체온을 조절하거나 붉게 물들어 상대를 위협했어요.",
      "꼬리 끝에는 '타고마이저'라 부르는 날카로운 골침 네 개가 달려 포식자를 물리쳤어요.",
    ],
    sentences: [
      { en: "Two rows of bony plates ran along the back of Stegosaurus.", ko: "스테고사우루스의 등에는 두 줄의 골판이 늘어서 있었어요." },
      { en: "Four sharp spikes guarded the tip of its tail.", ko: "네 개의 날카로운 가시가 꼬리 끝을 지켰어요." },
    ],
    quiz: {
      q: "스테고사우루스가 천적을 물리치기 위해 꼬리 끝에 달고 있던 무기는 무엇일까요?",
      choices: ["네 개의 날카로운 꼬리 골침", "독을 뿜는 주머니", "부채 모양의 깃털"],
      answer: 0,
    },
  },
  {
    id: "raptor",
    name: "벨로시랩터",
    en: "Velociraptor",
    latin: "Velociraptor mongoliensis",
    emoji: "🪶",
    era: "백악기 후기 (약 7,500만~7,100만 년 전)",
    diet: "육식",
    size: "길이 약 2m · 무게 약 18kg",
    home: [302, -278],
    roam: 5.5,
    view: [311.5, -275],
    facts: [
      "앞다리 뼈에서 깃털 자국이 발견되어, 오늘날의 새처럼 온몸과 팔에 깃털이 나 있었음이 밝혀졌어요.",
      "뒷발 둘째 발가락에 낫처럼 휜 큰 갈고리 발톱을 평소에는 들어 올려 날카롭게 유지했어요.",
      "단단한 힘줄로 뻣뻣하게 펴진 꼬리를 방향타처럼 휘둘러 빠르게 방향을 바꿨어요.",
    ],
    sentences: [
      { en: "Velociraptor had feathers on its arms like a modern bird.", ko: "벨로시랩터는 오늘날의 새처럼 팔에 깃털이 있었어요." },
      { en: "A curved sickle claw grew on each hind foot.", ko: "뒷발마다 낫처럼 휜 갈고리 발톱이 자랐어요." },
    ],
    quiz: {
      q: "화석 연구로 밝혀진 실제 벨로시랩터의 모습과 가장 가까운 것은 무엇일까요?",
      choices: ["새처럼 팔과 몸에 깃털이 나 있었다", "코끼리만큼 거대하고 네 발로 걸었다", "바다 깊은 곳에서만 헤엄쳐 살았다"],
      answer: 0,
    },
  },
  {
    id: "ankylo",
    name: "안킬로사우루스",
    en: "Ankylosaurus",
    latin: "Ankylosaurus magniventris",
    emoji: "🛡️",
    era: "백악기 후기 (약 6,800만~6,600만 년 전)",
    diet: "초식",
    size: "길이 약 8m · 무게 약 6톤",
    home: [388, -282],
    roam: 5.2,
    view: [378.5, -282],
    facts: [
      "목부터 등, 옆구리, 눈꺼풀까지 단단한 뼈 갑옷(골편)으로 덮인 '살아 있는 탱크'였어요.",
      "꼬리 끝의 뼈들이 하나로 뭉쳐진 묵직한 골봉(꼬리 곤봉)을 좌우로 휘둘러 방어했어요.",
      "낮고 넓은 몸통 덕분에 티라노사우루스도 쉽게 뒤집을 수 없었어요.",
    ],
    sentences: [
      { en: "Ankylosaurus wore heavy bony armor across its back.", ko: "안킬로사우루스는 등 전체에 두꺼운 뼈 갑옷을 입었어요." },
      { en: "It swung a heavy bony club at the end of its tail.", ko: "꼬리 끝에 달린 무거운 뼈 곤봉을 휘둘렀어요." },
    ],
    quiz: {
      q: "안킬로사우루스가 '살아 있는 탱크'라고 불리는 이유는 무엇일까요?",
      choices: ["등이 뼈 갑옷으로 덮이고 꼬리 끝에 뼈 곤봉이 있어서", "하늘을 가장 빠르게 날아서", "목이 나무보다 높아서"],
      answer: 0,
    },
  },
  {
    id: "spino",
    name: "스피노사우루스",
    en: "Spinosaurus",
    latin: "Spinosaurus aegyptiacus",
    emoji: "🐊",
    era: "백악기 중기 (약 9,900만~9,350만 년 전)",
    diet: "어식·육식",
    size: "길이 약 14m · 무게 약 7.5톤",
    home: [350, -279],
    roam: 4.6,
    view: [359.5, -275.5],
    facts: [
      "등뼈가 높이 자라 만들어진 1.6m 높이의 돛 모양 구조가 등 위에 우뚝 솟아 있어요.",
      "악어처럼 길고 좁은 주둥이와 원뿔 모양 이빨로 강과 석호에서 거대한 물고기를 사냥했어요.",
      "지느러미처럼 위아래로 넓적한 꼬리를 좌우로 저으며 물속에서도 헤엄을 잘 쳤어요.",
    ],
    sentences: [
      { en: "Spinosaurus had a tall sail on its back and hunted fish.", ko: "스피노사우루스는 등에 높은 돛이 있었고 물고기를 사냥했어요." },
      { en: "Its crocodile-like snout sensed movement in the water.", ko: "악어 같은 주둥이로 물속 움직임을 느꼈어요." },
    ],
    quiz: {
      q: "스피노사우루스가 물가와 강에서 물고기를 잡기에 알맞았던 신체 특징은 무엇일까요?",
      choices: ["악어처럼 긴 주둥이와 지느러미 같은 꼬리", "앵무새 같은 짧은 부리", "발굽처럼 뭉툭한 발가락"],
      answer: 0,
    },
  },
  {
    id: "pteranodon",
    name: "프테라노돈",
    en: "Pteranodon",
    latin: "Pteranodon longiceps",
    emoji: "🦅",
    era: "백악기 후기 (약 8,600만~8,450만 년 전)",
    diet: "어식·육식",
    size: "날개 폭 약 7m · 무게 약 25kg",
    home: [332, -326],
    roam: 13,
    view: [327.5, -315.5],
    facts: [
      "엄밀히는 공룡이 아니라 하늘을 날던 파충류인 '익룡'에 속해요.",
      "이름은 '이빨이 없는 날개'라는 뜻으로, 길고 뾰족한 부리에 이빨이 하나도 없었어요.",
      "길게 늘어난 넷째 손가락에 튼튼한 피부 날개막이 펼쳐져 상승 기류를 타고 바다 위를 활공했어요.",
    ],
    sentences: [
      { en: "Pteranodon was a flying reptile with a seven-meter wingspan.", ko: "프테라노돈은 날개 폭이 7미터에 달하는 하늘을 나는 파충류였어요." },
      { en: "Its name means wing without teeth.", ko: "그 이름은 이빨이 없는 날개라는 뜻이에요." },
    ],
    quiz: {
      q: "프테라노돈에 대한 설명으로 옳은 것은 무엇일까요?",
      choices: ["이빨 없는 긴 부리로 하늘을 활공하던 익룡이다", "네 발로 땅을 기어 다니던 갑옷 공룡이다", "초원을 달리던 초식 각룡이다"],
      answer: 0,
    },
  },
  {
    id: "parasauro",
    name: "파라사우롤로푸스",
    en: "Parasaurolophus",
    latin: "Parasaurolophus walkeri",
    emoji: "🎺",
    era: "백악기 후기 (약 7,650만~7,300만 년 전)",
    diet: "초식",
    size: "길이 약 9m · 무게 약 3톤 안팎",
    home: [346, -224],
    roam: 6,
    view: [346, -212],
    facts: [
      "머리 뒤로 길게 뻗은 볏은 속이 빈 관이어서, 숨을 불어 넣으면 나팔처럼 낮게 울렸을 거예요.",
      "오리 부리처럼 넓적한 입으로 잎을 뜯고, 촘촘하게 겹친 이빨로 갈아 먹었어요.",
      "천천히 걸을 때는 네 발로, 빨리 달릴 때는 두 뒷발로 움직인 것으로 보여요.",
    ],
    sentences: [
      { en: "Parasaurolophus had a long hollow crest on its head.", ko: "파라사우롤로푸스는 머리에 속이 빈 긴 볏이 있었어요." },
      { en: "Its crest may have worked like a trumpet.", ko: "그 볏은 나팔처럼 소리를 냈을지도 몰라요." },
    ],
    quiz: {
      q: "파라사우롤로푸스의 긴 볏은 무엇에 쓰였을 것으로 보일까요?",
      choices: ["땅을 파는 삽", "나팔처럼 소리를 울려 친구에게 신호 보내기", "물고기를 찌르는 창"],
      answer: 1,
    },
  },
  {
    id: "pachy",
    name: "파키케팔로사우루스",
    en: "Pachycephalosaurus",
    latin: "Pachycephalosaurus wyomingensis",
    emoji: "🪖",
    era: "백악기 후기 (약 6,800만~6,600만 년 전)",
    diet: "초식",
    size: "길이 약 4.5m · 무게 약 450kg",
    home: [396, -246],
    roam: 5.5,
    view: [384, -238],
    facts: [
      "이름은 '두꺼운 머리 도마뱀'이라는 뜻으로, 정수리 뼈 두께가 20cm를 넘기도 했어요.",
      "머리뼈 화석에서 다쳤다가 나은 자국이 발견되어, 서로 머리를 부딪치며 겨뤘다고 보는 학자가 많아요.",
      "둥근 머리 둘레와 코 위에는 작은 뼈 혹과 돌기가 오톨도톨 나 있었어요.",
    ],
    sentences: [
      { en: "Pachycephalosaurus had a thick dome on its skull.", ko: "파키케팔로사우루스는 머리뼈가 두껍고 둥글게 솟아 있었어요." },
      { en: "Two rivals may have bumped heads.", ko: "두 경쟁자가 서로 머리를 부딪쳤을지도 몰라요." },
    ],
    quiz: {
      q: "파키케팔로사우루스의 머리에서 가장 눈에 띄는 특징은 무엇일까요?",
      choices: ["아주 길고 뾰족한 뿔 세 개", "이빨이 없는 긴 부리", "헬멧처럼 두껍고 둥근 머리뼈"],
      answer: 2,
    },
  },
  {
    id: "gallimimus",
    name: "갈리미무스",
    en: "Gallimimus",
    latin: "Gallimimus bullatus",
    emoji: "🏃",
    era: "백악기 후기 (약 7,000만 년 전)",
    diet: "잡식",
    size: "길이 약 6m · 무게 약 440kg",
    home: [392, -338],
    roam: 7.5,
    view: [398, -324],
    facts: [
      "이름은 '닭을 닮은 것'이라는 뜻이지만, 생김새는 오늘날의 타조와 더 비슷해요.",
      "길고 날씬한 뒷다리 덕분에 공룡 가운데 가장 빠른 축에 들었을 것으로 보여요.",
      "이빨이 없는 부리로 식물과 작은 먹이를 골고루 먹은 것으로 짐작해요.",
    ],
    sentences: [
      { en: "Gallimimus looked like a giant ostrich.", ko: "갈리미무스는 거대한 타조처럼 생겼어요." },
      { en: "It ran fast on its long, slim legs.", ko: "길고 날씬한 다리로 빠르게 달렸어요." },
    ],
    quiz: {
      q: "갈리미무스는 오늘날의 어떤 동물과 가장 비슷하게 생겼을까요?",
      choices: ["타조", "거북", "하마"],
      answer: 0,
    },
  },
  {
    id: "therizino",
    name: "테리지노사우루스",
    en: "Therizinosaurus",
    latin: "Therizinosaurus cheloniformis",
    emoji: "✂️",
    era: "백악기 후기 (약 7,000만 년 전)",
    diet: "초식",
    size: "길이 약 9~10m · 무게 약 5톤",
    home: [292, -318],
    roam: 5.2,
    view: [299, -308],
    facts: [
      "앞발톱 길이가 50cm를 넘어, 지금까지 알려진 동물 가운데 가장 긴 발톱을 가졌어요.",
      "무섭게 생겼지만 식물을 먹었고, 긴 앞발로 나뭇가지를 끌어당겼을 것으로 보여요.",
      "가까운 친척 화석에 깃털 자국이 남아 있어, 몸에 깃털이 났을 것으로 짐작해요.",
    ],
    sentences: [
      { en: "Therizinosaurus had the longest claws of any known animal.", ko: "테리지노사우루스는 알려진 동물 중 가장 긴 발톱을 가졌어요." },
      { en: "It used its long arms to reach leafy branches.", ko: "긴 앞발로 잎이 많은 가지에 닿았어요." },
    ],
    quiz: {
      q: "테리지노사우루스는 긴 발톱을 주로 어디에 썼을 것으로 보일까요?",
      choices: ["하늘을 날 때 방향 잡기", "나뭇가지를 끌어당겨 잎 먹기", "바다 밑바닥 걷기"],
      answer: 1,
    },
  },
  {
    id: "allosaurus",
    name: "알로사우루스",
    en: "Allosaurus",
    latin: "Allosaurus fragilis",
    emoji: "🦴",
    era: "쥐라기 후기 (약 1억 5,500만~1억 5,000만 년 전)",
    diet: "육식",
    size: "길이 약 8.5m · 무게 약 1.5톤",
    home: [330, -345],
    roam: 6,
    view: [325, -333.5],
    facts: [
      "이름은 '다른 도마뱀'이라는 뜻으로, 티라노사우루스보다 훨씬 먼저 살았던 큰 사냥꾼이에요.",
      "두 눈 바로 앞 위쪽에 작은 뿔이 하나씩 솟아 있었어요.",
      "톱날 같은 이빨은 쉽게 빠지고 평생 새로 나서, 이빨 화석이 많이 발견돼요.",
    ],
    sentences: [
      { en: "Allosaurus had a small horn above each eye.", ko: "알로사우루스는 두 눈 위에 작은 뿔이 하나씩 있었어요." },
      { en: "It grew new teeth all its life.", ko: "평생 새 이빨이 났어요." },
    ],
    quiz: {
      q: "알로사우루스의 이빨 화석이 많이 발견되는 까닭은 무엇일까요?",
      choices: ["이빨이 돌로 되어 있어서", "이빨이 자주 빠지고 새로 나서", "이빨을 땅에 묻어 두어서"],
      answer: 1,
    },
  },
  {
    id: "carnotaurus",
    name: "카르노타우루스",
    en: "Carnotaurus",
    latin: "Carnotaurus sastrei",
    emoji: "🐂",
    era: "백악기 후기 (약 6,900만~6,600만 년 전)",
    diet: "육식",
    size: "길이 약 7.5~8m · 무게 약 1.3~2.1톤",
    home: [277, -272],
    roam: 5.5,
    view: [287.5, -268],
    facts: [
      "이름은 '고기를 먹는 황소'라는 뜻으로, 두 눈 위에 굵은 뿔이 있었어요.",
      "앞다리가 아주 짧아서, 짧기로 유명한 티라노사우루스보다도 더 작았어요.",
      "피부 자국 화석이 남아 있어, 작은 비늘 사이에 큰 돌기가 줄지어 난 것을 알 수 있어요.",
    ],
    sentences: [
      { en: "Carnotaurus had two thick horns like a bull.", ko: "카르노타우루스는 황소처럼 굵은 뿔이 두 개 있었어요." },
      { en: "Its arms were very short.", ko: "앞다리가 아주 짧았어요." },
    ],
    quiz: {
      q: "카르노타우루스의 이름에 '황소'가 들어간 까닭은 무엇일까요?",
      choices: ["풀을 되새김질해서", "발굽이 있어서", "눈 위에 굵은 뿔이 있어서"],
      answer: 2,
    },
  },
  {
    id: "dilophosaurus",
    name: "딜로포사우루스",
    en: "Dilophosaurus",
    latin: "Dilophosaurus wetherilli",
    emoji: "🐔",
    era: "쥐라기 전기 (약 1억 8,300만 년 전)",
    diet: "육식",
    size: "길이 약 6m · 무게 약 400kg",
    home: [408, -284],
    roam: 5.5,
    view: [398, -284],
    facts: [
      "이름은 '볏이 두 개인 도마뱀'이라는 뜻으로, 머리 위에 얇은 볏 두 장이 나란히 있었어요.",
      "영화에서는 독을 뱉고 목 주름을 펼치지만, 그랬다는 화석 증거는 없어요.",
      "그 시대에 살던 북아메리카의 땅 위 동물 가운데 가장 큰 편이었어요.",
    ],
    sentences: [
      { en: "Dilophosaurus had two crests on its head.", ko: "딜로포사우루스는 머리에 볏이 두 개 있었어요." },
      { en: "It did not spit venom like in the movie.", ko: "영화에서처럼 독을 뱉지는 않았어요." },
    ],
    quiz: {
      q: "화석으로 알 수 있는 딜로포사우루스의 진짜 모습은 무엇일까요?",
      choices: ["머리에 볏이 두 개 있었다", "독을 멀리 뱉었다", "목에 펼치는 주름이 있었다"],
      answer: 0,
    },
  },
  {
    id: "diplodocus",
    name: "디플로도쿠스",
    en: "Diplodocus",
    latin: "Diplodocus",
    emoji: "🦕",
    era: "쥐라기 후기 (약 1억 5,000만 년 전)",
    diet: "초식",
    size: "길이 약 24~28m",
    home: [280, -292],
    roam: 6,
    view: [291.5, -289],
    facts: [
      "몸길이가 버스 두 대를 이어 놓은 만큼 길었어요.",
      "꼬리뼈가 80개쯤 이어져 끝으로 갈수록 채찍처럼 가늘어졌어요.",
      "연필처럼 가는 이빨이 입 앞쪽에만 있어서, 가지에서 잎을 훑어 먹은 것으로 보여요.",
    ],
    sentences: [
      { en: "Diplodocus had a very long tail like a whip.", ko: "디플로도쿠스는 채찍처럼 아주 긴 꼬리가 있었어요." },
      { en: "Its teeth were shaped like pencils.", ko: "이빨이 연필처럼 생겼어요." },
    ],
    quiz: {
      q: "디플로도쿠스의 이빨은 무엇을 닮았을까요?",
      choices: ["톱날", "연필", "맷돌"],
      answer: 1,
    },
  },
  {
    id: "styraco",
    name: "스티라코사우루스",
    en: "Styracosaurus",
    latin: "Styracosaurus albertensis",
    emoji: "👑",
    era: "백악기 후기 (약 7,500만 년 전)",
    diet: "초식",
    size: "길이 약 5~5.5m · 무게 약 1.8~2.7톤",
    home: [406, -262],
    roam: 5.5,
    view: [396, -259],
    facts: [
      "이름은 '뾰족한 가시가 달린 도마뱀'이라는 뜻이에요.",
      "목 방패 둘레에 50cm가 넘는 긴 가시들이 왕관처럼 뻗어 있었어요.",
      "여러 마리의 뼈가 한곳에서 나와, 무리 지어 살았다고 보는 학자가 많아요.",
    ],
    sentences: [
      { en: "Styracosaurus had long spikes around its frill.", ko: "스티라코사우루스는 목 방패 둘레에 긴 가시가 있었어요." },
      { en: "It had one big horn on its nose.", ko: "코 위에 큰 뿔이 하나 있었어요." },
    ],
    quiz: {
      q: "스티라코사우루스와 트리케라톱스를 가장 쉽게 구별하는 방법은 무엇일까요?",
      choices: ["날개가 있는지 보기", "목 방패 둘레의 긴 가시 보기", "두 발로 걷는지 보기"],
      answer: 1,
    },
  },
];

export const dinoOf = (id: string) => DINOSAURS.find((d) => d.id === id);

/** Footpaths connecting the Dinosaur Island airport, base camp, lagoon overlook, and dinosaur viewing decks. */
export const DINO_LANES: Vec2[][] = [
  // Southwest airport spot [292.5, -240.8] -> Paleontology Base Camp -> Lagoon ring
  [
    [293, -241],
    [304, -249],
    [314, -256],
    [324, -267],
  ],
  // Southern & eastern loop (Triceratops -> Stegosaurus -> Ankylosaurus -> T. rex)
  [
    [314, -256],
    [330, -253],
    [348, -255],
    [362.5, -258.5],
    [374, -269],
    [378.5, -282],
    [378, -296],
    [373.5, -306.5],
  ],
  // Western & northern loop (Velociraptor -> Brachiosaurus -> Pteranodon cliff -> T. rex)
  [
    [314, -256],
    [311.5, -275],
    [313, -285.5],
    [319, -303],
    [327.5, -315.5],
    [342, -310],
    [359.5, -275.5],
    [373.5, -306.5],
  ],
  // South shore (hatchery -> Parasaurolophus meadow -> Pachycephalosaurus -> Ankylosaurus)
  [
    [304, -249],
    [313, -237],
    [326, -223.5],
    [346, -211],
    [367, -221],
    [384, -238],
    [385, -262],
    [378.5, -282],
  ],
  // Northeast plain (Gallimimus)
  [
    [378, -296],
    [393, -302],
    [398, -324],
  ],
  // Northwest grove (Therizinosaurus -> geysers -> Pteranodon cliff)
  [
    [319, -303],
    [299, -308],
    [307, -321],
    [327.5, -315.5],
  ],
  // West coast (Therizinosaurus -> Diplodocus -> Carnotaurus -> airport)
  [
    [299, -308],
    [291.5, -299],
    [291.5, -289],
    [287.5, -268],
    [290, -254],
    [293, -241],
  ],
  // East coast (Pachycephalosaurus path -> Styracosaurus -> Dilophosaurus -> plain)
  [
    [385, -262],
    [396, -259],
    [398, -272],
    [398, -284],
    [393, -302],
  ],
  // North cape (Allosaurus)
  [
    [327.5, -315.5],
    [323.5, -324],
    [325, -333.5],
  ],
];

/** Egg hatchery: a ring of nests with a pen for the babies. */
export const NEST_POS: Vec2 = [326, -231];
export const NEST_RADIUS = 5;
export const NEST_ENTRY: Vec2 = [326, -224.4];
/** Steaming pools that throw up water every few seconds: [x, z, pool radius]. */
export const GEYSERS: [number, number, number][] = [
  [302, -331, 1.9],
  [308.5, -334, 1.4],
  [304.5, -338, 1.1],
];
/** A giant rib cage you walk through, across the lane north of base camp. It runs along the lane. */
export const BONE_GATE: { pos: Vec2; length: number } = { pos: [312.7, -266], length: 11 };

/** Kept free of trees, rocks and lamps: [x, z, radius]. */
export const DINO_CLEARINGS: [number, number, number][] = [
  [NEST_POS[0], NEST_POS[1], NEST_RADIUS + 2],
  [NEST_ENTRY[0], NEST_ENTRY[1], 5],
  [304.5, -334, 7],
  [BONE_GATE.pos[0], BONE_GATE.pos[1], 8],
];

/** Push walkers out of the volcano cone, deep lagoon water, and base camp table on Dinosaur Island. */
export function dinoCollision(x: number, z: number, r = 0.5): Vec2 {
  if (Math.hypot(x - DINO_CENTER[0], z - DINO_CENTER[1]) > 96) return [x, z];
  const circles: [number, number, number][] = [
    [VOLCANO_POS[0], VOLCANO_POS[1], VOLCANO_RADIUS],
    [LAGOON_POS[0], LAGOON_POS[1], LAGOON_RADIUS - 1.4],
    [DINO_CAMP_POS[0], DINO_CAMP_POS[1], 2.4],
    [NEST_POS[0], NEST_POS[1], NEST_RADIUS],
    ...GEYSERS,
  ];
  for (const [cx, cz, cr] of circles) {
    const dx = x - cx;
    const dz = z - cz;
    const d = Math.hypot(dx, dz) || 1;
    const min = cr + r;
    if (d < min) {
      x = cx + (dx / d) * min;
      z = cz + (dz / d) * min;
    }
  }
  return [x, z];
}

// ── Fossil excavation mini-activity ──────────────────────────────────────
export type FossilId = "trex_skull" | "trike_frill" | "raptor_claw" | "stego_plate" | "ammonite" | "amber";

export type FossilSpec = {
  id: FossilId;
  name: string;
  en: string;
  emoji: string;
  era: string;
  note: string;
  sentence: { en: string; ko: string };
  /** Tile coordinates [col, row] on the 5x4 sandstone slab. */
  cells: [number, number][];
};

export const FOSSILS: FossilSpec[] = [
  {
    id: "trex_skull",
    name: "티라노사우루스 두개골 화석",
    en: "Tyrannosaurus Skull Fossil",
    emoji: "🦖",
    era: "백악기 후기 사암층",
    note: "커다란 눈구멍과 톱니 이빨 자국이 선명하게 보존된 육식공룡 두개골이에요.",
    sentence: { en: "We uncovered a Tyrannosaurus skull fossil in the sandstone.", ko: "우리는 사암층에서 티라노사우루스 두개골 화석을 발굴했어요." },
    cells: [[1, 1], [2, 1], [3, 1], [1, 2], [2, 2], [3, 2]],
  },
  {
    id: "trike_frill",
    name: "트리케라톱스 뿔·프릴 화석",
    en: "Triceratops Horned Frill",
    emoji: "🦏",
    era: "백악기 후기 이암층",
    note: "앞으로 뻗은 두 개의 이마 뿔과 부채꼴 목 방패 뼈가 함께 묻혀 있었어요.",
    sentence: { en: "Three fossil horns projected from the Triceratops skull.", ko: "트리케라톱스 두개골 화석에서 세 개의 뿔이 뻗어 있었어요." },
    cells: [[1, 0], [3, 0], [1, 1], [2, 1], [3, 1], [2, 2]],
  },
  {
    id: "raptor_claw",
    name: "벨로시랩터 갈고리 발톱 화석",
    en: "Velociraptor Sickle Claw",
    emoji: "🪶",
    era: "백악기 사막 사암층",
    note: "낫처럼 날카롭게 휘어진 뒷발 둘째 발가락의 사냥용 발톱 화석이에요.",
    sentence: { en: "This curved fossil claw belonged to a swift Velociraptor.", ko: "이 굽은 발톱 화석은 날쌘 벨로시랩터의 것이었어요." },
    cells: [[1, 1], [2, 1], [3, 2], [2, 3], [1, 3]],
  },
  {
    id: "stego_plate",
    name: "스테고사우루스 등 골판 화석",
    en: "Stegosaurus Dorsal Plate",
    emoji: "🌿",
    era: "쥐라기 후기 퇴적층",
    note: "표면에 핏줄 자국이 나뭇가지처럼 새겨진 오각형 등 골판이에요.",
    sentence: { en: "Fine grooves for blood vessels mark this Stegosaurus plate.", ko: "이 스테고사우루스 골판에는 핏줄이 지나가던 고운 홈이 나 있어요." },
    cells: [[2, 0], [1, 1], [2, 1], [3, 1], [1, 2], [2, 2]],
  },
  {
    id: "ammonite",
    name: "암모나이트 나선 패각 화석",
    en: "Ammonite Spiral Fossil",
    emoji: "🐚",
    era: "중생대 바다 석회암층",
    note: "공룡 시대의 바다를 헤엄치던 두족류의 달팽이 모양 껍데기 화석이에요.",
    sentence: { en: "Ammonites lived in warm ancient seas alongside dinosaurs.", ko: "암모나이트는 공룡과 같은 시대의 따뜻한 고대 바다에 살았어요." },
    cells: [[1, 1], [2, 1], [2, 2], [1, 2], [3, 1]],
  },
  {
    id: "amber",
    name: "고대 수액 호박 화석",
    en: "Prehistoric Amber",
    emoji: "🟠",
    era: "백악기 침엽수림 지층",
    note: "침엽수 송진이 굳어 보석처럼 투명해진 호박 속에 고대 식물 조각이 들어 있어요.",
    sentence: { en: "Golden tree resin hardened into amber over millions of years.", ko: "황금빛 나무 송진이 수천만 년 동안 굳어 호박이 되었어요." },
    cells: [[2, 1], [3, 1], [2, 2], [3, 2]],
  },
];

export const DIG_COLS = 5;
export const DIG_ROWS = 4;
export type DigTool = "chisel" | "brush";
export type DigBoard = {
  fossilId: FossilId;
  /** Rock cover thickness per cell (0 = fully exposed, 1 = soft sand, 2 = hard rock). */
  layers: number[];
  /** Boolean mask of cells containing parts of the fossil. */
  hasFossil: boolean[];
  moves: number;
};

export function createDigBoard(fossilId: FossilId, seed = 1): DigBoard {
  const spec = FOSSILS.find((f) => f.id === fossilId) ?? FOSSILS[0];
  let s = Math.max(1, Math.floor(Math.abs(seed)) % 2147483647);
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  const total = DIG_COLS * DIG_ROWS;
  const hasFossil = Array.from({ length: total }, (_, idx) => {
    const c = idx % DIG_COLS;
    const r = Math.floor(idx / DIG_COLS);
    return spec.cells.some(([fc, fr]) => fc === c && fr === r);
  });
  const layers = Array.from({ length: total }, (_, idx) => (hasFossil[idx] || rnd() < 0.7 ? 2 : 1));
  return { fossilId: spec.id, layers, hasFossil, moves: 0 };
}

export function isDigComplete(board: DigBoard): boolean {
  return board.hasFossil.every((isBone, i) => !isBone || board.layers[i] === 0);
}

/** Apply chisel (cracks hard rock 2->1 on center + orthogonal neighbours) or brush (sweeps sand 1->0 cleanly). */
export function applyDigTool(board: DigBoard, index: number, tool: DigTool): DigBoard {
  if (index < 0 || index >= board.layers.length || isDigComplete(board)) return board;
  const layers = [...board.layers];
  const col = index % DIG_COLS;
  const row = Math.floor(index / DIG_COLS);
  let changed = false;
  if (tool === "chisel") {
    const targets = [
      [col, row],
      [col - 1, row],
      [col + 1, row],
      [col, row - 1],
      [col, row + 1],
    ];
    for (const [c, r] of targets) {
      if (c < 0 || c >= DIG_COLS || r < 0 || r >= DIG_ROWS) continue;
      const i = r * DIG_COLS + c;
      if (layers[i] === 2) {
        layers[i] = 1;
        changed = true;
      } else if (c === col && r === row && layers[i] === 1 && !board.hasFossil[i]) {
        layers[i] = 0;
        changed = true;
      }
    }
  } else {
    // Brush gently sweeps soft sand (1 -> 0) and chips hard rock only if tapped twice? Keep distinct: 1 -> 0, or 2 -> 1 on single cell
    if (layers[index] > 0) {
      layers[index] = layers[index] - 1;
      changed = true;
    }
  }
  return changed ? { ...board, layers, moves: board.moves + 1 } : board;
}
