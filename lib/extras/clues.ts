import { COUNTRIES, type Country } from "../countries";
import { shuffle } from "../cookRecipes";

/** Someone or something to guess from clues, the vaguest first. */
export type Riddle = { emoji: string; name: string; en?: string; clues: { text: string; en?: string }[]; why: string; options: { emoji: string; name: string }[] };

type Animal = [emoji: string, name: string, en: string, clues: [en: string, ko: string][], why: string];
export const ANIMAL_RIDDLES: Animal[] = [
  ["🦉", "부엉이", "owl", [["I sleep during the day.", "나는 낮에 자요."], ["I can turn my head almost all the way around.", "나는 고개를 거의 한 바퀴 돌릴 수 있어요."], ["I am a bird that says hoo, hoo.", "나는 부엉부엉 우는 새예요."]], "부엉이는 눈을 굴릴 수 없는 대신 목을 아주 많이 돌려요."],
  ["🐙", "문어", "octopus", [["I have three hearts.", "나는 심장이 세 개예요."], ["I can change my color to hide.", "나는 색을 바꿔 숨을 수 있어요."], ["I have eight arms.", "나는 팔이 여덟 개예요."]], "문어의 심장은 세 개이고 피는 푸른빛이에요."],
  ["🦇", "박쥐", "bat", [["I find my way with sound.", "나는 소리로 길을 찾아요."], ["I sleep upside down.", "나는 거꾸로 매달려 자요."], ["I can fly, but I am not a bird.", "나는 날지만 새가 아니에요."]], "박쥐는 스스로 날 수 있는 하나뿐인 젖먹이동물 무리예요."],
  ["🐪", "낙타", "camel", [["I have very long eyelashes.", "나는 속눈썹이 아주 길어요."], ["I can live many days without water.", "나는 물 없이 여러 날을 살 수 있어요."], ["I have a hump on my back.", "나는 등에 혹이 있어요."]], "혹에는 물이 아니라 지방이 들어 있어요."],
  ["🐝", "꿀벌", "bee", [["I dance to talk with my friends.", "나는 춤으로 친구와 이야기해요."], ["I visit many flowers every day.", "나는 날마다 많은 꽃을 찾아가요."], ["I make honey.", "나는 꿀을 만들어요."]], "꿀벌은 8자 모양 춤으로 꽃이 있는 방향과 거리를 알려요."],
  ["🐬", "돌고래", "dolphin", [["I breathe air, but I live in the sea.", "나는 공기로 숨 쉬지만 바다에 살아요."], ["I call my friends with whistles.", "나는 휘파람 소리로 친구를 불러요."], ["I jump out of the water and look like I am smiling.", "나는 물 위로 뛰어오르고 웃는 얼굴처럼 보여요."]], "돌고래는 물고기가 아니라 젖먹이동물이에요."],
  ["🐢", "바다거북", "sea turtle", [["I lay my eggs on the beach.", "나는 바닷가에 알을 낳아요."], ["I can swim across the ocean.", "나는 넓은 바다를 건널 수 있어요."], ["I carry a shell on my back.", "나는 등딱지가 있어요."]], "바다거북은 자기가 태어난 바닷가 근처로 돌아와 알을 낳아요."],
  ["🦔", "고슴도치", "hedgehog", [["I come out at night to eat insects.", "나는 밤에 나와 벌레를 먹어요."], ["I roll into a ball when I am scared.", "나는 무서우면 몸을 공처럼 말아요."], ["My back is full of spines.", "내 등은 가시로 덮여 있어요."]], "고슴도치의 가시는 털이 단단하게 변한 거예요."],
  ["🐸", "개구리", "frog", [["I could not walk when I was a baby.", "나는 아기 때 걷지 못했어요."], ["I breathe through my skin, too.", "나는 살갗으로도 숨을 쉬어요."], ["I was a tadpole.", "나는 올챙이였어요."]], "개구리는 물과 땅을 오가며 살아서 양서류라고 해요."],
  ["🦘", "캥거루", "kangaroo", [["I use my tail to keep my balance.", "나는 꼬리로 균형을 잡아요."], ["My baby is as small as a bean when it is born.", "내 아기는 콩알만 하게 태어나요."], ["I carry my baby in a pouch.", "나는 아기를 주머니에 넣고 다녀요."]], "갓 태어난 아기 캥거루는 2cm쯤이고, 주머니 안에서 자라요."],
  ["🐧", "펭귄", "penguin", [["I am a bird, but I cannot fly.", "나는 새지만 날지 못해요."], ["I swim very fast.", "나는 헤엄을 아주 빨리 쳐요."], ["I look like I am wearing a black suit.", "나는 검은 양복을 입은 것 같아요."]], "펭귄의 날개는 물속을 나는 지느러미 구실을 해요."],
  ["🕷️", "거미", "spider", [["I am not an insect.", "나는 곤충이 아니에요."], ["I make very strong threads.", "나는 아주 튼튼한 실을 만들어요."], ["I have eight legs and make a web.", "나는 다리가 여덟 개이고 그물을 쳐요."]], "곤충은 다리가 여섯 개, 거미는 여덟 개예요."],
];

type Person = [emoji: string, name: string, clues: [string, string, string], why: string];
export const PEOPLE: Person[] = [
  ["🔤", "세종대왕", ["집현전 학자들과 함께 책을 만들었어요.", "측우기와 해시계가 이 왕 때 만들어졌어요.", "훈민정음을 만들었어요."], "조선의 네 번째 왕이에요. 1443년에 훈민정음을 만들고 1446년에 널리 알렸어요."],
  ["🐢", "이순신", ["전쟁 중에도 날마다 일기를 썼어요.", "한산도와 명량에서 크게 이겼어요.", "거북선을 이끌고 임진왜란에서 싸웠어요."], "이순신 장군의 난중일기는 유네스코 세계기록유산이에요."],
  ["📏", "장영실", ["신분이 낮았지만 솜씨를 인정받아 벼슬을 얻었어요.", "세종 때 궁궐에서 일했어요.", "스스로 시각을 알리는 물시계 자격루를 만들었어요."], "자격루는 정해진 때가 되면 인형이 종과 북을 쳐서 시각을 알렸어요."],
  ["🌿", "허준", ["선조 임금을 돌본 의원이었어요.", "우리 땅에서 나는 약재를 백성이 알기 쉽게 적었어요.", "동의보감을 썼어요."], "동의보감은 1610년에 완성되었고 세계기록유산이에요."],
  ["🎨", "신사임당", ["강릉 오죽헌에서 태어났어요.", "풀과 벌레 그림으로 이름났어요.", "율곡 이이의 어머니이고 오만 원권에 나와요."], "글과 그림에 모두 뛰어난 조선 시대 예술가예요."],
  ["🗺️", "김정호", ["조선 후기에 평생 지도를 연구했어요.", "10리마다 점을 찍어 거리를 알 수 있게 했어요.", "대동여지도를 만들었어요."], "대동여지도는 22첩을 모두 펼쳐 이으면 높이가 6미터를 넘어요."],
  ["✊", "유관순", ["이화학당에 다니던 학생이었어요.", "고향 천안으로 내려가 만세 운동을 준비했어요.", "1919년 아우내 장터에서 독립 만세를 외쳤어요."], "감옥에서도 만세를 부르며 뜻을 굽히지 않았어요."],
  ["👑", "선덕여왕", ["지혜로 세 가지 일을 미리 알았다는 이야기가 전해요.", "황룡사에 높은 구층 목탑을 세우게 했어요.", "신라의 첫 여왕이에요."], "첨성대도 선덕여왕 때 세웠다고 전해요."],
  ["🏹", "광개토대왕", ["열여덟 살쯤에 왕이 되었어요.", "우리나라 처음으로 알려진 연호 '영락'을 썼어요.", "고구려의 땅을 크게 넓혔어요."], "아들 장수왕이 아버지의 업적을 새긴 커다란 비석을 세웠어요."],
  ["🔬", "마리 퀴리", ["폴란드에서 태어나 프랑스에서 공부했어요.", "폴로늄과 라듐을 찾아냈어요.", "서로 다른 과학 분야에서 노벨상을 두 번 받았어요."], "1903년에 물리학상, 1911년에 화학상을 받았어요."],
  ["🖼️", "레오나르도 다빈치", ["하늘을 나는 기계를 그림으로 설계했어요.", "글을 거울에 비친 것처럼 거꾸로 적었어요.", "모나리자를 그렸어요."], "화가이면서 과학자이자 발명가였어요."],
  ["🕊️", "넬슨 만델라", ["감옥에서 27년쯤을 보냈어요.", "피부색으로 사람을 가르는 법에 맞섰어요.", "남아프리카 공화국의 첫 흑인 대통령이에요."], "1993년에 노벨 평화상을 받고 이듬해 대통령이 되었어요."],
];

export function animalRound(n: number, rnd: () => number = Math.random): Riddle[] {
  return shuffle(ANIMAL_RIDDLES, rnd).slice(0, n).map((a) => ({
    emoji: a[0],
    name: a[1],
    en: a[2],
    clues: a[3].map(([en, ko]) => ({ en, text: ko })),
    why: a[4],
    options: withOthers(a, ANIMAL_RIDDLES, 5, rnd).map((x) => ({ emoji: x[0], name: x[1] })),
  }));
}
export function peopleRound(n: number, rnd: () => number = Math.random): Riddle[] {
  return shuffle(PEOPLE, rnd).slice(0, n).map((p) => ({
    emoji: p[0],
    name: p[1],
    clues: p[2].map((text) => ({ text })),
    why: p[3],
    // the little picture would give the answer away
    options: withOthers(p, PEOPLE, 5, rnd).map((x) => ({ emoji: "", name: x[1] })),
  }));
}

/** Food, then the greeting, then the capital. A clue never names the country. */
export function nationRiddle(c: Country, rnd: () => number = Math.random): Riddle {
  const hide = (s: string) => s.replaceAll(c.name, "이 나라");
  // countries that share a greeting or a dish with this one would be right as well
  const fair = COUNTRIES.filter((x) => x.id === c.id || (x.hello[1] !== c.hello[1] && x.food[0] !== c.food[0]));
  return {
    emoji: c.flag,
    name: c.name,
    clues: [{ text: hide(`맛볼 음식: ${c.food[0]}. ${c.food[1]}`) }, { text: hide(`인사말: ${c.hello[0]} (${c.hello[1]})`) }, { text: hide(`수도: ${c.capital}`) }],
    why: `${c.name}의 수도: ${c.capital}. 쓰는 돈: ${c.money}.`,
    options: withOthers(c, fair, 5, rnd).map((x) => ({ emoji: "", name: x.name })),
  };
}
/** Without Singapore, the Vatican and Mexico, whose capitals carry the same name. */
export const nationRound = (n: number, rnd: () => number = Math.random) => shuffle(COUNTRIES.filter((c) => !c.capital.startsWith(c.name)), rnd).slice(0, n).map((c) => nationRiddle(c, rnd));

function withOthers<T>(one: T, all: T[], others: number, rnd: () => number): T[] {
  return shuffle([one, ...shuffle(all.filter((x) => x !== one), rnd).slice(0, others)], rnd);
}
