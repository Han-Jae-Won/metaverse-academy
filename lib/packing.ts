import { shuffle } from "./countries";
import { outfitFor, type CityWeather, type Outfit } from "./lifeQuestions";

/**
 * Packing a cabin bag for the weather at the destination right now. Four of eight things belong in it:
 * two that every trip needs and two for the weather. scripts/tour.test.mjs checks every weather.
 */
export type Thing = { id: string; emoji: string; en: string; ko: string };
const thing = (id: string, emoji: string, en: string, ko: string): Thing => ({ id, emoji, en, ko });

const PASSPORT = thing("passport", "🛂", "passport", "여권");
const BRUSH = thing("brush", "🪥", "toothbrush", "칫솔");
const SCISSORS = thing("scissors", "✂️", "scissors", "가위");
const WATER = thing("water", "🍶", "big bottle of water", "큰 물병");
const UMBRELLA = thing("umbrella", "☂️", "umbrella", "우산");
const RAINCOAT = thing("raincoat", "🧥", "raincoat", "비옷");
const COAT = thing("coat", "🧥", "thick coat", "두꺼운 외투");
const GLOVES = thing("gloves", "🧤", "gloves", "장갑");
const SCARF = thing("scarf", "🧣", "scarf", "목도리");
const BOOTS = thing("boots", "🥾", "snow boots", "눈 장화");
const JACKET = thing("jacket", "🧥", "light jacket", "가벼운 겉옷");
const PANTS = thing("pants", "👖", "long pants", "긴바지");
const SHIRT = thing("shirt", "👔", "long-sleeved shirt", "긴소매 셔츠");
const SNEAKERS = thing("sneakers", "👟", "sneakers", "운동화");
const HAT = thing("hat", "👒", "sun hat", "햇볕 가리는 모자");
const TSHIRT = thing("tshirt", "👕", "T-shirt", "반소매 티셔츠");
const SANDALS = thing("sandals", "🩴", "sandals", "샌들");
const SWIMSUIT = thing("swimsuit", "🩱", "swimsuit", "수영복");
const GLASSES = thing("glasses", "🕶️", "sunglasses", "선글라스");

const FOR: Record<Outfit, { say: string; right: [Thing, Thing]; wrong: [Thing, Thing] }> = {
  wet: { say: "비가 와서 젖지 않게 챙겨요", right: [UMBRELLA, RAINCOAT], wrong: [GLASSES, BOOTS] },
  snow: { say: "눈이 와서 따뜻하게 챙겨요", right: [COAT, GLOVES], wrong: [SANDALS, SWIMSUIT] },
  cold: { say: "아주 추워서 따뜻하게 챙겨요", right: [COAT, SCARF], wrong: [SANDALS, SWIMSUIT] },
  cool: { say: "쌀쌀해서 겉옷을 챙겨요", right: [JACKET, PANTS], wrong: [SWIMSUIT, BOOTS] },
  mild: { say: "포근해서 가볍게 챙겨요", right: [SHIRT, SNEAKERS], wrong: [COAT, BOOTS] },
  hot: { say: "더워서 시원하게 챙겨요", right: [HAT, TSHIRT], wrong: [COAT, GLOVES] },
};

export const BAG_SIZE = 4;
export type Card = Thing & { fits: boolean; why: string };

export function packingCards(w: Pick<CityWeather, "temp" | "sky">, rnd: () => number = Math.random): Card[] {
  const f = FOR[outfitFor(w)];
  const card = (t: Thing, fits: boolean, why: string): Card => ({ ...t, fits, why });
  return shuffle(
    [
      card(PASSPORT, true, "다른 나라에 갈 때 꼭 있어야 해요."),
      card(BRUSH, true, "어디를 가든 날마다 써요."),
      ...f.right.map((t) => card(t, true, `${f.say}.`)),
      ...f.wrong.map((t) => card(t, false, `지금 날씨에는 어울리지 않아요. ${f.say}.`)),
      card(SCISSORS, false, "뾰족한 가위는 비행기 안에 들고 탈 수 없어요. 부치는 짐에 넣어요."),
      card(WATER, false, "국제선에는 100mL가 넘는 물을 들고 탈 수 없어요. 안에 들어가서 마셔요."),
    ],
    rnd,
  );
}

/** Three stars without a mistake, two for one or two, one for finishing. */
export const packingStars = (mistakes: number) => (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);
