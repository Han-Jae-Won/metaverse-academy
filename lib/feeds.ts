import "server-only";
import type { FeedId } from "./feedTabs";
import { isHeavy } from "./calmNews";
import { aboutIt, koreanNames, pageNames, type WikiAnswer } from "./koreanNames";
import type { CityWeather, Rate, Sky } from "./lifeQuestions";

export type FeedItem = {
  title: string;
  sub?: string;
  link?: string;
  image?: string;
  /** Small text on the right, e.g. time or traffic. */
  meta?: string;
  /** Large leading badge, e.g. "🌧️ 12°". */
  badge?: string;
  /** English text the reader can listen to. */
  speak?: string;
  /** Not in Korean: offer a translation. */
  foreign?: boolean;
  /** The same in Korean: the name from Wikipedia, the rest from the translator in the reader's browser (lib/koreanize.ts). */
  ko?: { title?: string; sub?: string };
  /** Searches, "at least this many" (Google rounds down to 100, 200, 500...). */
  traffic?: number;
  /** Other articles about the same thing. */
  more?: { title: string; link: string; source?: string; ko?: string }[];
  /** A Korean article about a foreign search. */
  korean?: { title: string; link: string };
  /** The numbers behind the text, for the daily questions (lib/lifeQuestions.ts). */
  weather?: CityWeather;
  forecast?: Forecast;
  rate?: Rate;
  /** Won for one unit, day by day, oldest first. */
  history?: { date: string; krw: number }[];
};

export type Forecast = {
  en: string;
  word: string;
  /** Local time of the reading, "16:00". */
  at: string;
  humidity: number;
  wind: number;
  sunrise: string;
  sunset: string;
  /** Fine dust (PM2.5), in µg/m³. Missing when the air service did not answer. */
  dust?: number;
  hours: { at: string; icon: string; temp: number }[];
  days: { date: string; icon: string; word: string; max: number; min: number; rain: number }[];
};

export type Feed = {
  title: string;
  source: string;
  sourceUrl: string;
  /** When the information was really fetched. */
  updatedAt: string;
  items: FeedItem[];
  note?: string;
  /** The source did not answer, so this is the last copy we had. */
  old?: boolean;
};

const UA = "MetaverseAcademy/1.0 (educational demo; https://metaverse-academy.vercel.app)";
const FEED_TIMEOUT_MS = 8000;
const WIKI_WAIT_MS = 1500;

/** Always asks the source. The route keeps the answer, where its age is known. */
async function get(url: string): Promise<Response> {
  const res = await fetch(url, { signal: AbortSignal.timeout(FEED_TIMEOUT_MS), headers: { "User-Agent": UA }, cache: "no-store" });
  if (!res.ok) throw new Error(`${new URL(url).host} ${res.status}`);
  return res;
}

// ── RSS ──────────────────────────────────────────────────────────────
function decode(s: string) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&")
    .trim();
}
function tag(xml: string, name: string) {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1]) : undefined;
}
function attr(xml: string, name: string, a: string) {
  const m = xml.match(new RegExp(`<${name}[^>]*\\s${a}="([^"]+)"`));
  return m ? decode(m[1]) : undefined;
}
function items(xml: string) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
}
/** Only web addresses may become links. */
const web = (url?: string) => (url && /^https?:\/\//.test(url) ? url : undefined);
function stripHtml(s?: string) {
  return s?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
function ago(date?: string) {
  if (!date) return undefined;
  const t = new Date(date).getTime();
  if (Number.isNaN(t)) return undefined;
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return "방금";
  if (m < 60) return `${m}분 전`;
  if (m < 60 * 24) return `${Math.round(m / 60)}시간 전`;
  return `${Math.round(m / 1440)}일 전`;
}

async function googleNews(url: string): Promise<FeedItem[]> {
  const xml = await (await get(url)).text();
  return items(xml)
    .slice(0, 20)
    .map((it) => {
      const raw = tag(it, "title") ?? "";
      const source = tag(it, "source");
      const title = source && raw.endsWith(` - ${source}`) ? raw.slice(0, -(source.length + 3)) : raw;
      return { title, sub: source, link: web(tag(it, "link")), meta: ago(tag(it, "pubDate")) };
    });
}

/** Korean names and a Korean article for foreign searches, where there are any. The list is fine without them. */
async function inKorean(list: FeedItem[], wiki: string): Promise<FeedItem[]> {
  const words = list.map((i) => i.title);
  const titles = words.flatMap(pageNames).slice(0, 50).join("|"); // the most one question may hold
  const page = `https://${wiki}.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=langlinks%7Cpageprops&ppprop=disambiguation&lllang=ko&lllimit=max&titles=${encodeURIComponent(titles)}`;
  const names = await get(page)
    .catch(() => new Promise((r) => setTimeout(r, WIKI_WAIT_MS)).then(() => get(page))) // it turns busy addresses away for a second
    .then((r) => r.json() as Promise<WikiAnswer>)
    .then((a) => koreanNames(words, a))
    .catch(() => new Map<string, string>());
  return Promise.all(
    list.map(async (it) => {
      const name = names.get(it.title);
      const found = await googleNews(`https://news.google.com/rss/search?q=${encodeURIComponent(`${name ?? it.title} when:3d`)}&${GN}`).catch(() => []);
      const about = aboutIt(found.filter((n) => n.link && !isHeavy(n.title)), it.title, name);
      return { ...it, ko: name ? { title: name } : undefined, korean: about && { title: about.title, link: about.link! } };
    }),
  );
}

async function googleTrends(geo: string): Promise<FeedItem[]> {
  const xml = await (await get(`https://trends.google.com/trending/rss?geo=${geo}`)).text();
  return items(xml)
    .slice(0, 20)
    .map((it) => {
      const title = tag(it, "title") ?? "";
      const approx = tag(it, "ht:approx_traffic");
      const news = [...it.matchAll(/<ht:news_item>([\s\S]*?)<\/ht:news_item>/g)].flatMap(([, n]) => {
        const [t, link] = [tag(n, "ht:news_item_title"), web(tag(n, "ht:news_item_url"))];
        return t && link ? [{ title: t, link, source: tag(n, "ht:news_item_source") }] : [];
      });
      return {
        title,
        sub: news[0]?.title,
        link: news[0]?.link ?? `https://www.google.com/search?q=${encodeURIComponent(title)}`,
        image: web(tag(it, "ht:picture")),
        meta: approx ? `검색 ${approx}` : undefined,
        traffic: approx ? Number(approx.replace(/\D/g, "")) || undefined : undefined,
        more: news.slice(1, 3),
        speak: geo === "US" || geo === "GB" ? title : undefined,
        foreign: geo !== "KR",
      };
    })
    // the source lists the newest first; the most searched comes first here, so the numbers mean something
    .sort((a, b) => (b.traffic ?? 0) - (a.traffic ?? 0))
    .map((t, i) => ({ ...t, badge: String(i + 1) }));
}

// ── weather ──────────────────────────────────────────────────────────
const CITIES: [ko: string, en: string, flag: string, lat: number, lon: number][] = [
  ["서울", "Seoul", "🇰🇷", 37.57, 126.98],
  ["부산", "Busan", "🇰🇷", 35.18, 129.08],
  ["도쿄", "Tokyo", "🇯🇵", 35.68, 139.69],
  ["베이징", "Beijing", "🇨🇳", 39.9, 116.4],
  ["방콕", "Bangkok", "🇹🇭", 13.76, 100.5],
  ["두바이", "Dubai", "🇦🇪", 25.2, 55.27],
  ["파리", "Paris", "🇫🇷", 48.86, 2.35],
  ["런던", "London", "🇬🇧", 51.51, -0.13],
  ["카이로", "Cairo", "🇪🇬", 30.04, 31.24],
  ["뉴욕", "New York", "🇺🇸", 40.71, -74.01],
  ["리우데자네이루", "Rio de Janeiro", "🇧🇷", -22.91, -43.17],
  ["시드니", "Sydney", "🇦🇺", -33.87, 151.21],
];
export function wmo(code: number): [string, string] {
  if (code === 0) return ["☀️", "맑음"];
  if (code <= 2) return ["🌤️", "구름 조금"];
  if (code === 3) return ["☁️", "흐림"];
  if (code <= 48) return ["🌫️", "안개"];
  if (code <= 57) return ["🌦️", "이슬비"];
  if (code <= 67) return ["🌧️", "비"];
  if (code <= 77) return ["🌨️", "눈"];
  if (code <= 82) return ["🌧️", "소나기"];
  if (code <= 86) return ["🌨️", "눈보라"];
  return ["⛈️", "뇌우"];
}
export function skyOf(code: number): Sky {
  if (code <= 2) return "clear";
  if (code === 3) return "cloud";
  if (code <= 48) return "fog";
  if (code <= 67) return "rain";
  if (code <= 77) return "snow";
  if (code <= 82) return "rain";
  return code <= 86 ? "snow" : "storm";
}
type Reading = {
  current: { temperature_2m: number; weather_code: number; relative_humidity_2m: number; wind_speed_10m: number; time: string };
  hourly: { time: string[]; temperature_2m: number[]; weather_code: number[] };
  daily: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: (number | null)[]; sunrise: string[]; sunset: string[] };
};
const clock = (iso: string) => iso.slice(11, 16);

async function weather(): Promise<FeedItem[]> {
  const at = `latitude=${CITIES.map((c) => c[3]).join(",")}&longitude=${CITIES.map((c) => c[4]).join(",")}&timezone=auto`;
  const [data, air] = await Promise.all([
    get(
      `https://api.open-meteo.com/v1/forecast?${at}&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&forecast_days=5`,
    ).then((r) => r.json() as Promise<Reading[]>),
    get(`https://air-quality-api.open-meteo.com/v1/air-quality?${at}&current=pm2_5`)
      .then((r) => r.json() as Promise<{ current?: { pm2_5?: number | null } }[]>)
      .catch(() => []), // the forecast is still useful without it
  ]);
  return data.map((d, i) => {
    const [icon, word] = wmo(d.current.weather_code);
    const [name, en, flag] = CITIES[i];
    const temp = Math.round(d.current.temperature_2m);
    const badge = `${icon} ${temp}°`;
    const now = Math.max(0, d.hourly.time.findIndex((t) => t > d.current.time));
    const dust = air[i]?.current?.pm2_5;
    return {
      title: `${flag} ${name}`,
      badge,
      weather: { city: name, flag, temp, sky: skyOf(d.current.weather_code), badge },
      meta: `현지 ${clock(d.current.time)}`,
      forecast: {
        en,
        word,
        at: clock(d.current.time),
        humidity: d.current.relative_humidity_2m,
        wind: Math.round(d.current.wind_speed_10m),
        sunrise: clock(d.daily.sunrise[0]),
        sunset: clock(d.daily.sunset[0]),
        dust: typeof dust === "number" ? Math.round(dust) : undefined,
        hours: Array.from({ length: 8 }, (_, k) => now + k * 3).map((h) => ({ at: clock(d.hourly.time[h]), icon: wmo(d.hourly.weather_code[h])[0], temp: Math.round(d.hourly.temperature_2m[h]) })),
        days: d.daily.time.map((date, k) => ({
          date,
          icon: wmo(d.daily.weather_code[k])[0],
          word: wmo(d.daily.weather_code[k])[1],
          max: Math.round(d.daily.temperature_2m_max[k]),
          min: Math.round(d.daily.temperature_2m_min[k]),
          rain: d.daily.precipitation_probability_max[k] ?? 0,
        })),
      },
    };
  });
}

// ── money ────────────────────────────────────────────────────────────
const CURRENCIES: [string, string, string, number][] = [
  ["USD", "🇺🇸", "미국 달러", 1],
  ["JPY", "🇯🇵", "일본 엔", 100],
  ["EUR", "🇪🇺", "유로", 1],
  ["CNY", "🇨🇳", "중국 위안", 1],
  ["GBP", "🇬🇧", "영국 파운드", 1],
  ["AUD", "🇦🇺", "호주 달러", 1],
  ["CAD", "🇨🇦", "캐나다 달러", 1],
  ["CHF", "🇨🇭", "스위스 프랑", 1],
  ["THB", "🇹🇭", "태국 바트", 1],
];
async function money(): Promise<{ items: FeedItem[]; note: string }> {
  const syms = ["KRW", ...CURRENCIES.map((c) => c[0]).filter((c) => c !== "USD")].join(",");
  const from = new Date(Date.now() - 31 * 86400_000).toISOString().slice(0, 10);
  let days: [date: string, rates: Record<string, number>][];
  try {
    const d = (await (await get(`https://api.frankfurter.dev/v1/${from}..?base=USD&symbols=${syms}`)).json()) as { rates: Record<string, Record<string, number>> };
    days = Object.entries(d.rates).sort(([a], [b]) => (a < b ? -1 : 1));
    if (!days.length) throw new Error("no rates");
  } catch {
    // today's numbers alone, from the older address
    const d = (await (await get(`https://api.frankfurter.app/latest?from=USD&to=${syms}`)).json()) as { date: string; rates: Record<string, number> };
    days = [[d.date, d.rates]];
  }
  const [date, latest] = days[days.length - 1];
  const won = (rates: Record<string, number>, c: string) => rates.KRW / (c === "USD" ? 1 : rates[c]);
  const items = CURRENCIES.filter(([c]) => won(latest, c) > 0).map(([c, flag, name, unit]) => {
    const krw = won(latest, c) * unit;
    return {
      title: `${flag} ${name}`,
      badge: `${unit === 1 ? "" : unit}${c}`,
      rate: { code: c, flag, krw: krw / unit },
      history: days.filter(([, r]) => won(r, c) > 0).map(([d, r]) => ({ date: d, krw: won(r, c) })),
      sub: `${unit.toLocaleString()} ${c} = ${krw.toLocaleString("ko-KR", { maximumFractionDigits: krw < 100 ? 2 : 0 })}원`,
    };
  });
  return { items, note: `${date} 기준이에요. 실제 은행에서 바꾸는 값과는 달라요.` };
}

// ── on this day ──────────────────────────────────────────────────────
async function onThisDay(): Promise<FeedItem[]> {
  const now = new Date(Date.now() + 9 * 3600_000); // Korea date
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(now.getUTCDate()).padStart(2, "0");
  const res = await get(`https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/selected/${mm}/${dd}`);
  const d = (await res.json()) as {
    selected: { text: string; year: number; pages: { titles?: { normalized?: string }; thumbnail?: { source: string }; content_urls?: { desktop?: { page?: string } } }[] }[];
  };
  return d.selected
    .sort((a, b) => b.year - a.year)
    .slice(0, 40)
    .map((e) => ({
      title: e.text,
      badge: String(e.year),
      sub: e.pages[0]?.titles?.normalized,
      image: e.pages.find((p) => p.thumbnail)?.thumbnail?.source,
      link: e.pages[0]?.content_urls?.desktop?.page,
      speak: `In ${e.year}, ${e.text}`,
      foreign: true,
    }));
}

// ── hacker news ──────────────────────────────────────────────────────
async function hackerNews(): Promise<FeedItem[]> {
  const ids = ((await (await get("https://hacker-news.firebaseio.com/v0/topstories.json")).json()) as number[]).slice(0, 15);
  const stories = await Promise.all(
    ids.map(async (id) => {
      try {
        return (await (await get(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)).json()) as { title: string; url?: string; id: number; score: number; by: string; time: number; descendants?: number };
      } catch {
        return null;
      }
    }),
  );
  return stories
    .filter((s) => s !== null)
    .map((s, i) => ({
      title: s.title,
      badge: String(i + 1),
      sub: web(s.url) ? new URL(s.url!).host.replace(/^www\./, "") : "news.ycombinator.com",
      link: web(s.url) ?? `https://news.ycombinator.com/item?id=${s.id}`,
      meta: `▲ ${s.score} · 💬 ${s.descendants ?? 0}`,
      speak: s.title,
      foreign: true,
    }));
}

// ── BBC (English) ────────────────────────────────────────────────────
async function bbc(section: string): Promise<FeedItem[]> {
  const xml = await (await get(`https://feeds.bbci.co.uk/${section}/rss.xml`)).text();
  return items(xml)
    .filter((it) => !tag(it, "title")?.startsWith("Watch Newsround")) // the programme, pinned on top several times
    .slice(0, 20)
    .map((it) => {
      const title = tag(it, "title") ?? "";
      const desc = stripHtml(tag(it, "description"));
      return { title, sub: desc, link: web(tag(it, "link")), image: web(attr(it, "media:thumbnail", "url")), meta: ago(tag(it, "pubDate")), speak: desc ? `${title}. ${desc}` : title, foreign: true };
    });
}

const GN = "hl=ko&gl=KR&ceid=KR:ko";
type Source = Pick<Feed, "title" | "source" | "sourceUrl" | "note"> & { load: () => Promise<FeedItem[] | { items: FeedItem[]; note: string }> };

const korean = (title: string, topic?: string): Source => ({
  title,
  source: "Google 뉴스",
  sourceUrl: `https://news.google.com/?${GN}`,
  load: () => googleNews(`https://news.google.com/rss${topic ? `/headlines/section/topic/${topic}` : ""}?${GN}`),
});
/** Korean news of the last days with these words in it. */
const search = (title: string, words: string): Source => ({
  title,
  source: "Google 뉴스",
  sourceUrl: `https://news.google.com/search?q=${encodeURIComponent(words)}&${GN}`,
  load: () => googleNews(`https://news.google.com/rss/search?q=${encodeURIComponent(words)}&${GN}`),
});
const english = (title: string, section: string, page: string): Source => ({
  title,
  source: "BBC",
  sourceUrl: `https://www.bbc.co.uk/${page}`,
  note: "🔊를 누르면 제목과 요약을 영어로 읽어 줘요. 아래 낱말도 눌러 보세요.",
  load: () => bbc(section),
});
const trends = (title: string, geo: string, wiki?: string, note?: string): Source => ({
  title,
  source: wiki ? "Google 트렌드, 위키백과, Google 뉴스" : "Google 트렌드",
  sourceUrl: `https://trends.google.com/trending?geo=${geo}`,
  note,
  load: async () => (wiki ? inKorean(await googleTrends(geo), wiki) : googleTrends(geo)),
});

const SOURCES: Record<FeedId, Source> = {
  weather: { title: "🌤️ 세계 날씨", source: "Open-Meteo", sourceUrl: "https://open-meteo.com", load: weather },
  money: { title: "💱 환율 정보", source: "Frankfurter (유럽중앙은행 기준환율)", sourceUrl: "https://frankfurter.dev", load: money },
  onthisday: {
    title: "📜 역사 속 오늘 (영어)",
    source: "Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/Wikipedia:Selected_anniversaries",
    note: "🔊를 누르면 영어로 읽어 줘요. 아래 낱말도 눌러 보세요.",
    load: onThisDay,
  },
  "trend-kr": trends("🇰🇷 한국 인기 검색어", "KR"),
  "trend-us": trends("🌎 세계 인기 검색어", "US", "en", "영어 검색어는 🔊로 발음을 들어 볼 수 있어요."),
  "trend-gb": trends("🌎 세계 인기 검색어", "GB", "en", "영어 검색어는 🔊로 발음을 들어 볼 수 있어요."),
  "trend-jp": trends("🌎 세계 인기 검색어", "JP", "ja"),
  "trend-fr": trends("🌎 세계 인기 검색어", "FR", "fr"),
  "trend-br": trends("🌎 세계 인기 검색어", "BR", "pt"),
  "trend-tech": {
    title: "💡 테크 트렌드",
    source: "GeekNews (Google 뉴스)",
    sourceUrl: "https://news.hada.io",
    note: "개발자들이 요즘 눈여겨보는 소식을 한글로 모았어요.",
    load: () => googleNews(`https://news.google.com/rss/search?q=${encodeURIComponent("site:news.hada.io when:3d")}&${GN}`),
  },
  "trend-hn": { title: "💡 테크 트렌드", source: "Hacker News", sourceUrl: "https://news.ycombinator.com", note: "전 세계 개발자들이 지금 가장 많이 보는 글이에요.", load: hackerNews },
  "news-top": korean("📰 주요 뉴스"),
  "news-science": korean("📰 과학 뉴스", "SCIENCE"),
  "news-tech": korean("💻 기술 뉴스", "TECHNOLOGY"),
  "news-health": korean("📰 건강 뉴스", "HEALTH"),
  "news-sports": korean("📰 스포츠 뉴스", "SPORTS"),
  "news-culture": korean("📰 문화 뉴스", "ENTERTAINMENT"),
  "news-money": korean("📰 경제 뉴스", "BUSINESS"),
  "news-world": korean("🌍 세계 뉴스", "WORLD"),
  "news-ai": search("🤖 요즘 AI 소식", '"AI" when:1d'),
  "news-ai-life": search("🤖 요즘 AI 소식", '"AI" (학교 OR 학생 OR 과학 OR 병원 OR 로봇 OR 환경) when:3d'),
  "news-ai-words": search("🤖 요즘 AI 소식", '"AI 에이전트" OR "피지컬 AI" OR "생성형 AI" OR 챗봇 OR 딥페이크 OR 자율주행 OR 휴머노이드 OR "AI 반도체" when:3d'),
  "news-econ-words": search("🪙 요즘 경제 소식", "환율 OR 기준금리 OR 물가 OR 수출 OR 관세 OR 코스피 OR 소상공인 OR 일자리 when:2d"),
  "news-en": english("🇬🇧 영어 뉴스", "news/world", "news/world"),
  "news-en-kids": english("🇬🇧 어린이 영어 뉴스", "newsround", "newsround"),
  "news-en-science": english("🇬🇧 과학 영어 뉴스", "news/science_and_environment", "news/science_and_environment"),
  "news-en-tech": english("🇬🇧 기술 영어 뉴스", "news/technology", "news/technology"),
  "news-en-culture": english("🇬🇧 문화 영어 뉴스", "news/entertainment_and_arts", "news/entertainment_and_arts"),
};

/** The last good answer of each source, for when it stops answering. Lives as long as this server instance. */
const lastGood = new Map<FeedId, Feed>();

export async function loadFeed(id: FeedId): Promise<Feed> {
  const { load, ...about } = SOURCES[id];
  try {
    const got = await load();
    const feed: Feed = { ...about, ...(Array.isArray(got) ? { items: got } : got), updatedAt: new Date().toISOString() };
    if (!feed.items.length) throw new Error("nothing in it");
    lastGood.set(id, feed);
    return feed;
  } catch (e) {
    console.error("feed", id, e);
    const kept = lastGood.get(id);
    if (kept) return { ...kept, old: true };
    const slow = e instanceof Error && (e.name === "TimeoutError" || e.name === "AbortError");
    return {
      ...about,
      updatedAt: new Date().toISOString(),
      items: [],
      note: slow ? "외부 정보 응답이 늦어 잠시 불러오지 못했어요. 조금 뒤 다시 열어 주세요." : "지금은 외부 정보를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.",
    };
  }
}
