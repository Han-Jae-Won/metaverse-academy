import test from "node:test";
import assert from "node:assert/strict";
import { useTsImports } from "./ts-imports.mjs";

useTsImports();
const { isHeavy } = await import("../lib/calmNews.ts");
const { wordsIn } = await import("../lib/newsWords.ts");
const { POSTS, POSTS_A_DAY, postsFor } = await import("../lib/newsDetective.ts");
const { trendRounds } = await import("../lib/trendGame.ts");
const { weatherTalk } = await import("../lib/weatherTalk.ts");
const { FEED_IDS, FEED_TABS } = await import("../lib/feedTabs.ts");
const { loadFeed } = await import("../lib/feeds.ts");

test("heavy headlines are folded, everyday ones are not", () => {
  for (const t of ["성탄절 구호품 받으려다…나이지리아서 최소 19명 압사", "DR Congo floods kill at least 115 in Kinshasa", "A suicide bomber attacked a procession", "Police say she had been stabbed.", "Incineraron a un hombre como responsable de un asesinato"])
    assert.ok(isHeavy(t), t);
  for (const t of ["연휴 귀경길·월요일 출근길 두 차례 강한 눈", "Muriel Siebert became the first woman to own a seat", "Demand for cash jumps in Canada after cyber-attack warning", "Skilled chefs share stable recipes", "Executive shows a new warm coat", undefined])
    assert.ok(!isHeavy(t), t);
});

test("news words are found in any form", () => {
  assert.deepEqual(wordsIn("China warns of global economic chaos over US chip law").map((w) => w.en), ["warn", "global", "economic", "law"]);
  assert.deepEqual(wordsIn("Scientists discovered species, countries agreed").map((w) => w.en), ["scientist", "discover", "species", "agree"]);
  assert.deepEqual(wordsIn("The of an"), []);
});

test("the detective gets five different posts a day, one or more of them fine", () => {
  assert.equal(POSTS.length % POSTS_A_DAY, 0);
  const seen = new Set();
  for (const day of ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31"]) {
    const posts = postsFor(day);
    assert.equal(posts.length, POSTS_A_DAY);
    assert.ok(posts.some((p) => p.odd === null) && posts.some((p) => p.odd !== null));
    for (const p of posts) {
      seen.add(p.title);
      const from = POSTS.find((x) => x.title === p.title);
      assert.equal(new Set(p.lines).size, 3);
      if (p.odd !== null) assert.equal(p.lines[p.odd], from.lines[from.odd]);
    }
  }
  assert.equal(seen.size, POSTS.length);
});

test("search pairs always have a clear winner", () => {
  const items = [500, 500, 200, 100, 1000, 200].map((traffic, i) => ({ title: `말${i}`, traffic }));
  for (let n = 0; n < 200; n++) {
    const rounds = trendRounds(items, `${n}`);
    assert.equal(rounds.length, 5);
    for (const [a, b] of rounds) assert.notEqual(a.traffic, b.traffic);
  }
  assert.equal(trendRounds(items.map((i) => ({ ...i, traffic: 200 })), "x"), null);
  assert.equal(trendRounds([], "x"), null);
});

test("the weather is said in proper English", () => {
  assert.equal(weatherTalk("서울", "Seoul", "cloud", -3).en, "It's cloudy in Seoul. It's minus 3 degrees.");
  assert.equal(weatherTalk("부산", "Busan", "clear", 1).en, "It's clear in Busan. It's 1 degree.");
});

/* ---------- the feeds, with the internet played by the test ---------- */

const rss = (items) => `<rss><channel>${items.join("")}</channel></rss>`;
const trend = (t, n, news) => `<item><title>${t}</title><ht:approx_traffic>${n}+</ht:approx_traffic>${news.map((x) => `<ht:news_item><ht:news_item_title>${x}</ht:news_item_title><ht:news_item_url>https://e.example/${encodeURI(x)}</ht:news_item_url></ht:news_item>`).join("")}</item>`;
let down = false;
globalThis.fetch = async (url) => {
  if (down) throw new Error("offline");
  const { host, searchParams, pathname } = new URL(url);
  const json = (x) => new Response(JSON.stringify(x));
  if (host === "trends.google.com") return new Response(rss([trend("a", 200, ["하나", "둘", "셋"]), trend("b", "1,000", [])]));
  if (host === "api.frankfurter.dev") return json({ rates: { "2026-12-24": { KRW: 1400, JPY: 140 }, "2026-12-23": { KRW: 1300, JPY: 130 } } });
  if (host === "air-quality-api.open-meteo.com") return new Response("", { status: 500 });
  if (host === "api.open-meteo.com") {
    const n = searchParams.get("latitude").split(",").length;
    const times = Array.from({ length: 120 }, (_, h) => `2026-12-${28 + Math.floor(h / 24)}T${String(h % 24).padStart(2, "0")}:00`);
    const five = (v) => Array(5).fill(v);
    return json(
      Array.from({ length: n }, () => ({
        current: { time: "2026-12-28T16:15", temperature_2m: 3.4, weather_code: 0, relative_humidity_2m: 40, wind_speed_10m: 5 },
        hourly: { time: times, temperature_2m: times.map((_, i) => i), weather_code: times.map(() => 61) },
        daily: { time: five("2026-12-28"), weather_code: five(3), temperature_2m_max: five(5), temperature_2m_min: five(-2), precipitation_probability_max: five(null), sunrise: five("2026-12-28T07:45"), sunset: five("2026-12-28T17:20") },
      })),
    );
  }
  if (host === "feeds.bbci.co.uk") return new Response(rss([`<item><title>It&#x27;s ${pathname}</title><link>javascript:alert(1)</link><description>&lt;b&gt;Hi&lt;/b&gt;</description></item>`]));
  throw new Error(`unexpected ${host}`);
};
console.error = () => {};

test("every tab is a feed of its own", () => {
  for (const [id, tabs] of Object.entries(FEED_TABS)) {
    assert.equal(tabs[0].id, id);
    for (const t of tabs) assert.ok(FEED_IDS.includes(t.id));
  }
});

test("searches come with the most searched first, and other articles", async () => {
  const { items } = await loadFeed("trend-kr");
  assert.deepEqual(items.map((i) => [i.badge, i.title, i.traffic]), [["1", "b", 1000], ["2", "a", 200]]);
  assert.deepEqual(items[1].more.map((m) => m.title), ["둘", "셋"]);
});

test("rates keep a month of history and use the newest day", async () => {
  const { items, note } = await loadFeed("money");
  assert.deepEqual(items.map((i) => i.rate.code), ["USD", "JPY"]);
  assert.equal(items[1].rate.krw, 10);
  assert.deepEqual(items[0].history, [{ date: "2026-12-23", krw: 1300 }, { date: "2026-12-24", krw: 1400 }]);
  assert.match(note, /2026-12-24/);
});

test("weather starts from the next hour and works without the dust service", async () => {
  const { items } = await loadFeed("weather");
  const f = items[0].forecast;
  assert.equal(items.length, 12);
  assert.deepEqual(f.hours.map((h) => h.at), ["17:00", "20:00", "23:00", "02:00", "05:00", "08:00", "11:00", "14:00"]);
  assert.equal(f.dust, undefined);
  assert.equal(f.days[0].rain, 0);
});

test("odd addresses never become links", async () => {
  const [it] = (await loadFeed("news-en")).items;
  assert.equal(it.title, "It's /news/world/rss.xml");
  assert.equal(it.sub, "Hi");
  assert.equal(it.link, undefined);
});

test("when a source is down, the last copy is shown with its own time", async () => {
  const before = await loadFeed("trend-kr");
  down = true;
  const after = await loadFeed("trend-kr");
  assert.equal(after.old, true);
  assert.equal(after.updatedAt, before.updatedAt);
  const never = await loadFeed("trend-jp");
  assert.deepEqual([never.items, never.old], [[], undefined]);
  assert.ok(never.note);
});
