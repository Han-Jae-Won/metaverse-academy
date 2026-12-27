/**
 * Three questions a day made from the live weather and exchange rates that the information hall already shows.
 * Nothing here depends on the browser, so scripts/life.test.mjs can check every weather and every currency.
 */
export type Sky = "clear" | "cloud" | "fog" | "rain" | "snow" | "storm";
export type CityWeather = { city: string; flag: string; temp: number; sky: Sky; badge: string };
/** `krw`: won for one unit of the currency. */
export type Rate = { code: string; flag: string; krw: number };

export type LifeQuestion = {
  kind: "dress" | "who" | "money";
  /** What the feed says, shown above the question. */
  facts: string;
  prompt: string;
  /** English to read and hear with the question. */
  en?: string;
  /** `en`: the option itself is English and can be heard. */
  options: { text: string; en?: boolean; ko?: string }[];
  answer: number;
  explain: string;
};

export type Outfit = "wet" | "snow" | "cold" | "cool" | "mild" | "hot";
export function outfitFor(w: Pick<CityWeather, "temp" | "sky">): Outfit {
  if (w.sky === "snow") return "snow";
  if (w.sky === "rain" || w.sky === "storm") return "wet";
  if (w.temp <= 5) return "cold";
  if (w.temp <= 16) return "cool";
  if (w.temp <= 24) return "mild";
  return "hot";
}

type Line = { en: string; ko: string };
const UMBRELLA: Line = { en: "Don't forget your umbrella.", ko: "우산 잊지 마." };
const RAINCOAT: Line = { en: "Put on your raincoat.", ko: "비옷을 입어." };
const SNOW_BOOTS: Line = { en: "Put on your snow boots and gloves.", ko: "눈 장화를 신고 장갑을 껴." };
const COAT: Line = { en: "Wear a thick coat and a scarf.", ko: "두꺼운 외투를 입고 목도리를 해." };
const WARM_COAT: Line = { en: "Button up your warm coat.", ko: "따뜻한 외투 단추를 잠가." };
const JACKET: Line = { en: "Take a light jacket with you.", ko: "가벼운 겉옷을 챙겨 가." };
const LONG_SLEEVES: Line = { en: "A long-sleeved shirt is enough.", ko: "긴소매 셔츠면 충분해." };
const SHORTS: Line = { en: "Wear a T-shirt and shorts.", ko: "반소매 티셔츠와 반바지를 입어." };
const SANDALS: Line = { en: "Wear your sandals today.", ko: "오늘은 샌들을 신어." };
const SWIMSUIT: Line = { en: "Bring your swimsuit.", ko: "수영복을 가져와." };
const SUNGLASSES: Line = { en: "Put on your sunglasses.", ko: "선글라스를 써." };

/** Wrong lines are ones nobody would say in that weather; the in-between ones are left out on purpose. */
const DRESS: Record<Outfit, { say: string; right: Line[]; wrong: Line[] }> = {
  wet: { say: "비가 오니 젖지 않게 챙겨야 해요.", right: [UMBRELLA, RAINCOAT], wrong: [SUNGLASSES, SNOW_BOOTS, SWIMSUIT] },
  snow: { say: "눈이 오니 손발이 젖거나 얼지 않게 해요.", right: [SNOW_BOOTS], wrong: [SHORTS, SANDALS, SWIMSUIT] },
  cold: { say: "5도 아래면 아주 추워요. 두꺼운 외투가 필요해요.", right: [COAT, WARM_COAT], wrong: [SHORTS, SANDALS, SWIMSUIT] },
  cool: { say: "6도에서 16도는 쌀쌀해서 겉옷이 있으면 좋아요.", right: [JACKET], wrong: [SHORTS, SWIMSUIT, SNOW_BOOTS] },
  mild: { say: "17도에서 24도는 두꺼운 옷이 필요 없는 포근한 날씨예요.", right: [LONG_SLEEVES], wrong: [COAT, SNOW_BOOTS, WARM_COAT] },
  hot: { say: "25도가 넘으면 더워서 얇고 짧은 옷이 좋아요.", right: [SHORTS], wrong: [COAT, SNOW_BOOTS, WARM_COAT] },
};
/** Weathers where the same line could also be right, so they never stand side by side in one question. */
const NEAR: Record<Outfit, Outfit[]> = { wet: ["snow"], snow: ["wet", "cold"], cold: ["wet", "snow", "cool"], cool: ["wet", "cold", "mild"], mild: ["wet", "cool", "hot"], hot: ["wet", "mild"] };

/** `per`: how many units the rate is quoted for. Things: Korean name, English with its verb, price. */
const PRICES: Record<string, { unit: string; en: string; per: number; things: [string, string, number][] }> = {
  USD: { unit: "달러", en: "dollars", per: 1, things: [["햄버거", "The hamburger is", 6], ["샌드위치", "The sandwich is", 8]] },
  JPY: { unit: "엔", en: "yen", per: 100, things: [["라면", "The ramen is", 800], ["삼각김밥", "The rice ball is", 200]] },
  EUR: { unit: "유로", en: "euros", per: 1, things: [["크루아상", "The croissant is", 2], ["피자", "The pizza is", 9]] },
  CNY: { unit: "위안", en: "yuan", per: 1, things: [["만두", "The dumplings are", 20], ["볶음밥", "The fried rice is", 30]] },
  GBP: { unit: "파운드", en: "pounds", per: 1, things: [["홍차", "The tea is", 3], ["생선튀김", "The fish and chips is", 12]] },
  AUD: { unit: "호주 달러", en: "dollars", per: 1, things: [["과일 주스", "The fruit juice is", 7], ["코알라 인형", "The koala doll is", 20]] },
  CAD: { unit: "캐나다 달러", en: "dollars", per: 1, things: [["메이플 쿠키", "The maple cookies are", 6], ["팬케이크", "The pancakes are", 12]] },
  CHF: { unit: "프랑", en: "francs", per: 1, things: [["초콜릿", "The chocolate is", 5], ["치즈", "The cheese is", 8]] },
  THB: { unit: "바트", en: "baht", per: 1, things: [["볶음국수", "The fried noodles are", 60], ["망고", "The mango is", 50]] },
};

/** A rate that can be multiplied in your head: two leading digits, e.g. 1437 → 1400, 9.24 → 9.2 won. */
export function easyRate(won: number) {
  const step = 10 ** (Math.floor(Math.log10(won)) - 1);
  return Math.round(won / step) * step;
}
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

export function rng(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
type Rnd = () => number;
const pick = <T>(list: T[], r: Rnd) => list[Math.floor(r() * list.length)];
export function mix<T>(list: T[], r: Rnd) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const place = (w: CityWeather) => `${w.flag} ${w.city}`;

function dress(w: CityWeather, r: Rnd): LifeQuestion {
  const d = DRESS[outfitFor(w)];
  const right = pick(d.right, r);
  const options = mix([right, ...d.wrong], r);
  return {
    kind: "dress",
    facts: `지금 ${place(w)} ${w.badge}`,
    prompt: "밖에 나가는 친구에게 해 줄 말은 무엇일까요?",
    options: options.map((o) => ({ text: o.en, en: true, ko: o.ko })),
    answer: options.indexOf(right),
    explain: `${d.say} ${right.en} = ${right.ko}`,
  };
}

/** Hear the advice, find the city it is meant for. Null when today's weather is too much alike everywhere. */
function who(cities: CityWeather[], skip: CityWeather, r: Rnd): LifeQuestion | null {
  for (const w of mix(cities.filter((c) => c !== skip), r)) {
    const kind = outfitFor(w);
    const others = mix(cities.filter((c) => outfitFor(c) !== kind && !NEAR[kind].includes(outfitFor(c))), r).slice(0, 3);
    if (others.length < 2) continue;
    const line = pick(DRESS[kind].right, r);
    const options = mix([w, ...others], r);
    return {
      kind: "who",
      facts: "지금 세계 날씨",
      prompt: "이 말은 어느 도시에 있는 친구에게 해 줄 말일까요?",
      en: line.en,
      options: options.map((c) => ({ text: `${place(c)} ${c.badge}` })),
      answer: options.indexOf(w),
      explain: `${line.en} = ${line.ko} ${DRESS[kind].say}`,
    };
  }
  return null;
}

function money(rate: Rate, r: Rnd): LifeQuestion {
  const p = PRICES[rate.code];
  const [ko, en, price] = pick(p.things, r);
  const each = easyRate(rate.krw * p.per);
  const times = price / p.per;
  const total = Math.round(each * times);
  const wrong = [...new Set([total * 10, Math.round(total / 10), Math.round(each * (times + 1)), Math.round(each * (times + 2))])].filter((n) => n !== total).slice(0, 3);
  const options = mix([total, ...wrong], r);
  return {
    kind: "money",
    facts: `${rate.flag} 오늘 환율: ${p.per}${p.unit} = 약 ${won(each)}`,
    prompt: `여행 가서 ${price}${p.unit}짜리 ${josa(ko, "을", "를")} 사면 우리 돈으로 약 얼마일까요?`,
    en: `${en} ${price} ${p.en}.`,
    options: options.map((n) => ({ text: won(n) })),
    answer: options.indexOf(total),
    explain:
      p.per === 1
        ? `1${josa(p.unit, "이", "가")} 약 ${won(each)}이니까 ${price} × ${each.toLocaleString("ko-KR")} = ${won(total)}이에요.`
        : `${price}${josa(p.unit, "은", "는")} ${p.per}${josa(p.unit, "이", "가")} ${times}번이에요. ${times} × ${each.toLocaleString("ko-KR")} = ${won(total)}이에요.`,
  };
}
/** The word with the particle that fits its last syllable. */
function josa(word: string, closed: string, open: string) {
  return word + ((word.charCodeAt(word.length - 1) - 0xac00) % 28 ? closed : open);
}

/** Today's three: what to wear here, who the advice is for, and a sum with money. Null while the feeds are missing. */
export function lifeQuestions(day: string, weather: CityWeather[], rates: Rate[]): LifeQuestion[] | null {
  const usable = rates.filter((x) => PRICES[x.code] && x.krw > 0);
  if (weather.length < 2 || !usable.length) return null;
  const r = rng(day);
  const home = weather[0];
  const rate = pick(usable, r);
  const second = who(weather, home, r) ?? dress(pick(weather.slice(1), r), r);
  return [dress(home, r), second, money(rate, r)];
}
