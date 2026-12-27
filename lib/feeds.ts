import "server-only";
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
  /** The numbers behind the text, for the daily questions (lib/lifeQuestions.ts). */
  weather?: CityWeather;
  rate?: Rate;
};

export type Feed = { title: string; source: string; sourceUrl: string; updatedAt: string; items: FeedItem[]; note?: string };

export const FEED_IDS = ["weather", "money", "onthisday", "trend-kr", "trend-us", "trend-tech", "news-top", "news-world", "news-en"] as const;
export type FeedId = (typeof FEED_IDS)[number];

const UA = "MetaverseAcademy/1.0 (educational demo; https://metaverse-academy.vercel.app)";
const REVALIDATE = 600;
const FEED_TIMEOUT_MS = 8000;

async function get(url: string, init?: RequestInit): Promise<Response> {
  const signal = init?.signal ?? AbortSignal.timeout(FEED_TIMEOUT_MS);
  const res = await fetch(url, {
    ...init,
    signal,
    headers: { "User-Agent": UA, ...(init?.headers ?? {}) },
    next: { revalidate: REVALIDATE },
  });
  if (!res.ok) throw new Error(`${new URL(url).host} ${res.status}`);
  return res;
}

/** Shared fallback wrapper so every external feed handles timeout and fetch errors uniformly. */
async function withFallback(
  meta: Omit<Feed, "items" | "updatedAt">,
  loader: () => Promise<FeedItem[]>,
  updatedAt: string,
): Promise<Feed> {
  try {
    return { ...meta, updatedAt, items: await loader() };
  } catch (err) {
    const timedOut = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
    const note = timedOut
      ? "외부 정보 응답이 늦어 잠시 불러오지 못했어요. 조금 뒤 다시 열어 주세요."
      : "지금은 외부 정보를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.";
    return { ...meta, updatedAt, items: [], note };
  }
}

// ── RSS ──────────────────────────────────────────────────────────────
function decode(s: string) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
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
      return { title, sub: source, link: tag(it, "link"), meta: ago(tag(it, "pubDate")) };
    });
}

async function googleTrends(geo: string): Promise<FeedItem[]> {
  const xml = await (await get(`https://trends.google.com/trending/rss?geo=${geo}`)).text();
  return items(xml)
    .slice(0, 20)
    .map((it, i) => {
      const title = tag(it, "title") ?? "";
      const newsTitle = tag(it, "ht:news_item_title");
      return {
        title,
        badge: String(i + 1),
        sub: newsTitle,
        link: tag(it, "ht:news_item_url") ?? `https://www.google.com/search?q=${encodeURIComponent(title)}`,
        image: tag(it, "ht:picture"),
        meta: tag(it, "ht:approx_traffic") ? `검색 ${tag(it, "ht:approx_traffic")}` : undefined,
        speak: geo === "KR" ? undefined : title,
      };
    });
}

// ── weather ──────────────────────────────────────────────────────────
const CITIES: [string, string, number, number][] = [
  ["서울", "🇰🇷", 37.57, 126.98],
  ["부산", "🇰🇷", 35.18, 129.08],
  ["도쿄", "🇯🇵", 35.68, 139.69],
  ["베이징", "🇨🇳", 39.9, 116.4],
  ["방콕", "🇹🇭", 13.76, 100.5],
  ["두바이", "🇦🇪", 25.2, 55.27],
  ["파리", "🇫🇷", 48.86, 2.35],
  ["런던", "🇬🇧", 51.51, -0.13],
  ["카이로", "🇪🇬", 30.04, 31.24],
  ["뉴욕", "🇺🇸", 40.71, -74.01],
  ["리우데자네이루", "🇧🇷", -22.91, -43.17],
  ["시드니", "🇦🇺", -33.87, 151.21],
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
async function weather(): Promise<FeedItem[]> {
  const lat = CITIES.map((c) => c[2]).join(",");
  const lon = CITIES.map((c) => c[3]).join(",");
  const res = await get(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto`,
  );
  const data = (await res.json()) as {
    current: { temperature_2m: number; weather_code: number; relative_humidity_2m: number; wind_speed_10m: number; time: string };
    daily: { temperature_2m_max: number[]; temperature_2m_min: number[] };
  }[];
  return data.map((d, i) => {
    const [icon, word] = wmo(d.current.weather_code);
    const [name, flag] = CITIES[i];
    const temp = Math.round(d.current.temperature_2m);
    const badge = `${icon} ${temp}°`;
    return {
      title: `${flag} ${name}`,
      badge,
      weather: { city: name, flag, temp, sky: skyOf(d.current.weather_code), badge },
      sub: `${word} · 최고 ${Math.round(d.daily.temperature_2m_max[0])}° 최저 ${Math.round(d.daily.temperature_2m_min[0])}° · 습도 ${d.current.relative_humidity_2m}% · 바람 ${Math.round(d.current.wind_speed_10m)}km/h`,
      meta: `현지 ${d.current.time.slice(11, 16)}`,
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
async function money(): Promise<{ items: FeedItem[]; date: string }> {
  const syms = ["KRW", ...CURRENCIES.map((c) => c[0]).filter((c) => c !== "USD")].join(",");
  let res: Response;
  try {
    res = await get(`https://api.frankfurter.dev/v1/latest?base=USD&symbols=${syms}`);
  } catch {
    res = await get(`https://api.frankfurter.app/latest?from=USD&to=${syms}`);
  }
  const d = (await res.json()) as { date: string; rates: Record<string, number> };
  const rate = (c: string) => (c === "USD" ? 1 : d.rates[c]);
  const items = CURRENCIES.filter(([c]) => rate(c)).map(([c, flag, name, unit]) => {
    const krw = (d.rates.KRW / rate(c)) * unit;
    return {
      title: `${flag} ${name}`,
      badge: `${unit === 1 ? "" : unit}${c}`,
      rate: { code: c, flag, krw: krw / unit },
      sub: `${unit.toLocaleString()} ${c} = ${krw.toLocaleString("ko-KR", { maximumFractionDigits: krw < 100 ? 2 : 0 })}원`,
      meta: `1만원 = ${((10000 / krw) * unit).toLocaleString("ko-KR", { maximumFractionDigits: 2 })} ${c}`,
    };
  });
  return { items, date: d.date };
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
    .slice(0, 20)
    .map((e) => ({
      title: e.text,
      badge: String(e.year),
      sub: e.pages[0]?.titles?.normalized,
      image: e.pages.find((p) => p.thumbnail)?.thumbnail?.source,
      link: e.pages[0]?.content_urls?.desktop?.page,
      speak: `In ${e.year}, ${e.text}`,
    }));
}

// ── hacker news ──────────────────────────────────────────────────────
async function hackerNews(): Promise<FeedItem[]> {
  const ids = ((await (await get("https://hacker-news.firebaseio.com/v0/topstories.json")).json()) as number[]).slice(0, 15);
  const stories = await Promise.all(
    ids.map(async (id) => {
      try {
        return (await (await get(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)).json()) as { title: string; url?: string; score: number; by: string; time: number; descendants?: number };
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
      sub: s.url ? new URL(s.url).host.replace(/^www\./, "") : "news.ycombinator.com",
      link: s.url ?? `https://news.ycombinator.com/item?id=${ids[i]}`,
      meta: `▲ ${s.score} · 💬 ${s.descendants ?? 0}`,
      speak: s.title,
    }));
}

// ── BBC (English) ────────────────────────────────────────────────────
async function bbc(): Promise<FeedItem[]> {
  const xml = await (await get("https://feeds.bbci.co.uk/news/world/rss.xml")).text();
  return items(xml)
    .slice(0, 20)
    .map((it) => {
      const title = tag(it, "title") ?? "";
      const desc = stripHtml(tag(it, "description"));
      return { title, sub: desc, link: tag(it, "link"), image: attr(it, "media:thumbnail", "url"), meta: ago(tag(it, "pubDate")), speak: desc ? `${title}. ${desc}` : title };
    });
}

const GN = "hl=ko&gl=KR&ceid=KR:ko";

export async function loadFeed(id: FeedId): Promise<Feed> {
  const updatedAt = new Date().toISOString();
  switch (id) {
    case "weather":
      return withFallback({ title: "🌤️ 세계 날씨", source: "Open-Meteo", sourceUrl: "https://open-meteo.com" }, weather, updatedAt);
    case "money":
      try {
        const m = await money();
        return {
          title: "💱 환율 정보",
          source: "Frankfurter (유럽중앙은행 기준환율)",
          sourceUrl: "https://frankfurter.dev",
          updatedAt,
          items: m.items,
          note: `${m.date} 기준. 실제 은행 환전 가격과는 달라요.`,
        };
      } catch (err) {
        return withFallback(
          { title: "💱 환율 정보", source: "Frankfurter (유럽중앙은행 기준환율)", sourceUrl: "https://frankfurter.dev" },
          () => Promise.reject(err),
          updatedAt,
        );
      }
    case "onthisday":
      return withFallback(
        { title: "📜 역사 속 오늘 (영어)", source: "Wikipedia", sourceUrl: "https://en.wikipedia.org/wiki/Wikipedia:Selected_anniversaries", note: "🔊를 누르면 영어로 읽어 줘요." },
        onThisDay,
        updatedAt,
      );
    case "trend-kr":
      return withFallback(
        { title: "🇰🇷 한국 인기 검색어", source: "Google 트렌드", sourceUrl: "https://trends.google.co.kr/trending?geo=KR" },
        () => googleTrends("KR"),
        updatedAt,
      );
    case "trend-us":
      return withFallback(
        { title: "🌎 세계(미국) 인기 검색어", source: "Google Trends", sourceUrl: "https://trends.google.com/trending?geo=US", note: "영어 검색어는 🔊로 발음을 들어 볼 수 있어요." },
        () => googleTrends("US"),
        updatedAt,
      );
    case "trend-tech":
      return withFallback(
        { title: "💡 테크 트렌드", source: "Hacker News", sourceUrl: "https://news.ycombinator.com", note: "전 세계 개발자들이 지금 가장 많이 보는 글이에요." },
        hackerNews,
        updatedAt,
      );
    case "news-top":
      return withFallback(
        { title: "📰 주요 뉴스", source: "Google 뉴스", sourceUrl: "https://news.google.com/?hl=ko&gl=KR&ceid=KR:ko" },
        () => googleNews(`https://news.google.com/rss?${GN}`),
        updatedAt,
      );
    case "news-world":
      return withFallback(
        { title: "🌍 세계 뉴스", source: "Google 뉴스", sourceUrl: "https://news.google.com/topics/CAAqJggKIiBDQkFTRWdvSUwyMHZNRGx1YlY4U0FtdHZHZ0pMVWlnQVAB?hl=ko&gl=KR&ceid=KR:ko" },
        () => googleNews(`https://news.google.com/rss/headlines/section/topic/WORLD?${GN}`),
        updatedAt,
      );
    case "news-en":
      return withFallback(
        { title: "🇬🇧 영어 뉴스", source: "BBC News", sourceUrl: "https://www.bbc.com/news/world", note: "🔊를 누르면 헤드라인과 요약을 영어로 읽어 줘요." },
        bbc,
        updatedAt,
      );
  }
}
