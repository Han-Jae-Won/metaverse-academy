"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Check, X } from "lucide-react";
import { rideToLandmark } from "@/components/scene/Trip";
import { blip } from "@/lib/ambient";
import { COUNTRIES, countryOf, countryQuiz, kmBetween, standsIn, timeGap, type Country } from "@/lib/countries";
import { fetchFeed } from "@/lib/feed-client";
import { find } from "@/lib/find";
import { LANDMARKS, REGIONS, type Landmark, type Region } from "@/lib/landmarks";
import type { Rate } from "@/lib/lifeQuestions";
import { useStore } from "@/lib/store";
import { STICKER_REWARD, TRIP_MAX, TRIP_MIN, TRIP_REWARD, nextOnTrip, tripDone, useTour } from "@/lib/tour";
import { RIDES, modeBetween } from "@/lib/world/map";
import { Button, Modal, ProgressBar } from "./Modal";
import { useCapitalWeather } from "./useCapitalWeather";

const placesIn = (c: Country) => LANDMARKS.filter((l) => standsIn(l, c));
/** The continent island its landmarks stand on. */
const REGION_OF = Object.fromEntries(COUNTRIES.map((c) => [c.id, LANDMARKS.find((l) => l.flag === c.flag)!.region])) as Record<string, Region>;
const countryAt = (l: Landmark) => COUNTRIES.find((c) => c.flag === l.flag) ?? COUNTRIES.find((c) => standsIn(l, c))!;
const localTime = (tz: string, now: Date) => new Intl.DateTimeFormat("ko-KR", { timeZone: tz, weekday: "short", hour: "numeric", minute: "2-digit" }).format(now);
const roundKm = (km: number) => (Math.round(km / 100) * 100).toLocaleString("ko-KR");

const INPUT = "w-full rounded-xl border-2 border-slate-200 px-3 py-2 outline-none focus:border-accent";

/** The country desk: pick one of the countries, or read about the one that is open. */
export function CountriesPanel({ id }: { id?: string }) {
  const c = id ? countryOf(id) : undefined;
  return c ? <CountryCard c={c} /> : <CountryList />;
}

function CountryList() {
  const stickers = useTour((s) => s.stickers);
  const setPanel = useStore((s) => s.setPanel);
  const [q, setQ] = useState("");
  const [region, setRegion] = useState<Region>("asia");
  const list = q.trim() ? find(q, COUNTRIES.map((c) => ({ ...c, also: `${c.capital} ${placesIn(c).map((l) => l.name).join(" ")}` }))) : COUNTRIES.filter((c) => REGION_OF[c.id] === region);
  return (
    <Modal title="🌍 나라 안내소">
      <p className="mb-3 break-keep text-slate-600">
        가고 싶은 나라를 골라 인사말과 음식, 지금 날씨를 알아봐요. 문제를 맞히면 나라 스티커와 코인 {STICKER_REWARD}개를 받아요.
      </p>
      <div className="mb-1 flex justify-between text-sm font-semibold text-slate-600">
        <span>모은 스티커</span>
        <span className="tabular-nums">
          {stickers.length} / {COUNTRIES.length}
        </span>
      </div>
      <ProgressBar value={stickers.length / COUNTRIES.length} />
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="나라 찾기" placeholder="나라, 수도, 명소로 찾기 (예: 에펠탑)" className={`my-4 ${INPUT}`} />
      {!q.trim() && (
        <div className="mb-3 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {REGIONS.map((r) => (
            <button
              key={r.id}
              onClick={() => setRegion(r.id)}
              aria-pressed={region === r.id}
              className={`min-h-11 rounded-xl border-2 px-1 text-sm font-bold ${region === r.id ? "border-accent bg-accent/10 text-ink" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}
            >
              {r.name}
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {list.map((c) => (
          <button key={c.id} onClick={() => setPanel(`country:${c.id}`)} className="flex min-h-16 items-center gap-2.5 rounded-2xl border border-slate-200 px-3 py-2 text-left hover:border-accent hover:bg-slate-50">
            <span className="text-3xl">{c.flag}</span>
            <span className="min-w-0 flex-1">
              <span className="block break-keep font-bold leading-tight text-ink">{c.name}</span>
              <span className="block text-sm text-slate-600">명소 {placesIn(c).length}곳</span>
            </span>
            {stickers.includes(c.id) && <Check size={18} strokeWidth={3} className="shrink-0 text-accent" aria-label="스티커 받음" />}
          </button>
        ))}
      </div>
      {!list.length && <p className="py-8 text-center text-slate-600">찾는 나라가 없어요. 다른 말로 찾아보세요.</p>}
    </Modal>
  );
}

function CountryCard({ c }: { c: Country }) {
  const setPanel = useStore((s) => s.setPanel);
  const stamps = useStore((s) => s.stamps);
  const got = useTour((s) => s.stickers.includes(c.id));
  const { weather } = useCapitalWeather();
  const [rates, setRates] = useState<Rate[]>([]);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15_000);
    fetchFeed("money").then((f) => setRates(f.items.flatMap((i) => i.rate ?? [])), () => {});
    return () => clearInterval(t);
  }, []);
  const rate = rates.find((r) => r.code === c.code);
  // small units are quoted by the hundred, as banks do
  const unit = rate && rate.krw < 20 ? 100 : 1;
  const km = kmBetween(c.at);
  const sky = weather === "failed" ? "지금은 볼 수 없어요" : weather ? (weather[c.id]?.badge ?? "지금은 볼 수 없어요") : "불러오는 중";
  const go = (l: Landmark) => {
    setPanel(null);
    rideToLandmark(l);
  };
  const facts: [string, string, string?][] = [
    ["수도", c.capital],
    ["쓰는 말", c.langs.join(", ")],
    ["인사말", c.hello[0], c.hello[0] === c.hello[1] ? undefined : c.hello[1]],
    ["돈", c.money, rate && `${unit} ${c.code} = 약 ${Math.round(rate.krw * unit).toLocaleString("ko-KR")}원`],
    ["맛볼 음식", c.food[0], c.food[1]],
    ["알아 두기", c.tip],
  ];
  return (
    <Modal title={`${c.flag} ${c.name}`}>
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-accent/10 p-4 text-ink">
        <div>
          <div className="text-sm text-slate-700">{c.capital} 지금 날씨</div>
          <div className="text-lg font-bold">{sky}</div>
        </div>
        <div>
          <div className="text-sm text-slate-700">{c.capital} 지금 시각</div>
          <div className="text-lg font-bold tabular-nums">{localTime(c.tz, now)}</div>
        </div>
        {c.id !== "KR" && (
          <p className="col-span-2 break-keep text-sm text-slate-700">
            {timeGap(c.tz, now)}. 서울에서 {c.capital}까지 곧장 재면 약 {roundKm(km)}km예요.
          </p>
        )}
      </div>
      <dl className="my-4 divide-y divide-slate-100">
        {facts.map(([k, v, more]) => (
          <div key={k} className="flex gap-3 py-2.5">
            <dt className="w-20 shrink-0 text-sm font-semibold leading-6 text-slate-600">{k}</dt>
            <dd className="min-w-0 break-keep text-ink">
              <span className="font-semibold">{v}</span>
              {more && <span className="block text-sm text-slate-600">{more}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <CountryQuestion c={c} got={got} />
      <h3 className="mb-2 mt-5 font-bold text-ink">여기 있는 명소</h3>
      <div className="grid gap-2 sm:grid-cols-2">
        {placesIn(c).map((l) => (
          <button key={l.id} onClick={() => go(l)} className="flex min-h-14 items-center gap-3 rounded-xl border border-slate-200 px-3 py-2 text-left hover:border-accent hover:bg-slate-50">
            <span className="text-2xl">{l.emoji}</span>
            <span className="min-w-0 flex-1 break-keep font-bold text-ink">{l.name}</span>
            <span className="shrink-0 text-sm font-semibold text-slate-600">{stamps.includes(l.id) ? "도장 받음" : "가 보기"}</span>
          </button>
        ))}
      </div>
      <p className="mt-4 break-keep text-sm text-slate-600">
        진짜로 떠날 때는 어른과 함께{" "}
        <a href="https://www.0404.go.kr" target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-2">
          외교부 해외안전여행
        </a>
        에서 안전 소식을 먼저 확인해요. 날씨는 Open-Meteo, 환율은 Frankfurter에서 가져와요.
      </p>
      <div className="mt-4 flex flex-wrap justify-between gap-2">
        <Button variant="ghost" onClick={() => setPanel("countries")}>
          다른 나라 보기
        </Button>
        {c.id !== "KR" && <Button onClick={() => setPanel(`packing:${c.id}`)}>🧳 {c.name} 여행 가방 싸기</Button>}
      </div>
    </Modal>
  );
}

function CountryQuestion({ c, got }: { c: Country; got: boolean }) {
  const addSticker = useTour((s) => s.addSticker);
  const [open, setOpen] = useState(false);
  const q = useMemo(() => countryQuiz(c), [c]);
  const [tried, setTried] = useState<number[]>([]);
  const solved = tried.includes(q.answer);
  if (got && !open) return <p className="rounded-2xl bg-slate-50 px-4 py-3 font-semibold text-ink">{c.flag} 나라 스티커를 받았어요</p>;
  if (!open)
    return (
      <Button className="w-full" onClick={() => setOpen(true)}>
        문제 풀고 나라 스티커 받기 (+{STICKER_REWARD})
      </Button>
    );
  return (
    <section className="rounded-2xl bg-slate-50 p-4">
      <h3 className="break-keep font-bold text-ink">{q.prompt}</h3>
      <div className="mt-3 grid gap-2">
        {q.options.map((o, i) => {
          const right = solved && i === q.answer;
          const out = tried.includes(i) && i !== q.answer;
          return (
            <button
              key={o}
              disabled={solved || out}
              onClick={() => {
                setTried([...tried, i]);
                if (i !== q.answer) return blip(240, 0.22, { to: 170, type: "triangle", gain: 0.1 });
                [523, 659, 784].forEach((f, k) => blip(f, 0.12, { when: k * 0.08, type: "triangle", gain: 0.1 }));
                addSticker(c.id);
              }}
              className={`min-h-12 rounded-xl border-2 bg-white px-4 py-2 text-left font-semibold ${right ? "border-emerald-500 bg-emerald-50 text-ink" : out ? "border-slate-200 text-slate-400 line-through" : "border-slate-200 text-ink enabled:hover:border-accent"}`}
            >
              {o}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-3 min-h-6 break-keep text-slate-700">
        {solved ? `${q.explain} ${c.flag} 스티커를 붙였어요.` : tried.length ? "위의 안내를 다시 읽고 골라 보세요." : ""}
      </p>
    </section>
  );
}

/** Put three to five landmarks in order, then ride from one to the next. */
export function MyTripPanel() {
  const trip = useTour((s) => s.trip);
  const been = useTour((s) => s.been);
  const setTrip = useTour((s) => s.setTrip);
  const setPanel = useStore((s) => s.setPanel);
  const [q, setQ] = useState("");
  const stops = trip.flatMap((id) => LANDMARKS.find((l) => l.id === id) ?? []);
  const next = LANDMARKS.find((l) => l.id === nextOnTrip({ trip, been }));
  const done = tripDone({ trip, been });
  const full = trip.length >= TRIP_MAX;
  const left = TRIP_MIN - trip.length;
  const hits = q.trim() ? find(q, LANDMARKS.filter((l) => !trip.includes(l.id)).map((l) => ({ name: l.name, also: l.city, l }))).slice(0, 8) : [];
  const legs = stops.slice(1).map((l, i) => kmBetween(countryAt(stops[i]).at, countryAt(l).at));
  const total = stops.length ? kmBetween(countryAt(stops[0]).at) + legs.reduce((a, b) => a + b, 0) : 0;
  const move = (i: number, by: number) => {
    const ids = [...trip];
    [ids[i], ids[i + by]] = [ids[i + by], ids[i]];
    setTrip(ids);
  };
  const random = () => setTrip([...LANDMARKS].sort(() => Math.random() - 0.5).slice(0, TRIP_MIN).map((l) => l.id));
  const ICON = "flex h-11 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 enabled:hover:bg-slate-200 disabled:opacity-25";

  return (
    <Modal title="🗺️ 여행 계획소">
      <p className="mb-4 break-keep text-slate-600">
        가고 싶은 명소를 {TRIP_MIN}~{TRIP_MAX}곳 골라 차례를 정해요. 모두 돌면 코인 {TRIP_REWARD}개를 받아요. 코인은 하루에 한 번이에요.
      </p>
      {stops.length ? (
        <ol>
          {stops.map((l, i) => {
            const from = i ? stops[i - 1].region : "village";
            const ride = RIDES[modeBetween(from, l.region)];
            return (
              <li key={l.id}>
                <div className="py-1.5 pl-5 text-sm text-slate-600">
                  {ride.emoji} {ride.name}
                  {i ? "로" : "로 출발"}
                </div>
                <div className="flex items-center gap-1 rounded-2xl bg-slate-50 py-1.5 pl-3 pr-1">
                  <span className={`mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${been.includes(l.id) ? "bg-accent text-white" : "bg-white text-slate-700"}`}>
                    {been.includes(l.id) ? <Check size={17} strokeWidth={3} aria-label="다녀옴" /> : i + 1}
                  </span>
                  <span className="min-w-0 flex-1 break-keep">
                    <span className="block font-bold leading-tight text-ink">
                      {l.emoji} {l.name}
                    </span>
                    <span className="block text-sm text-slate-600">
                      {l.flag} {l.city}
                    </span>
                  </span>
                  <button className={ICON} disabled={!i} onClick={() => move(i, -1)} aria-label={`${l.name} 앞으로`}>
                    <ArrowUp size={18} />
                  </button>
                  <button className={ICON} disabled={i === stops.length - 1} onClick={() => move(i, 1)} aria-label={`${l.name} 뒤로`}>
                    <ArrowDown size={18} />
                  </button>
                  <button className={ICON} onClick={() => setTrip(trip.filter((id) => id !== l.id))} aria-label={`${l.name} 빼기`}>
                    <X size={18} />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="rounded-2xl bg-slate-50 px-4 py-6 text-center">
          <p className="mb-3 break-keep text-slate-600">아직 고른 곳이 없어요. 아래에서 찾거나, 아무 데나 골라 달라고 해 보세요.</p>
          <Button onClick={random}>깜짝 여행 짜 주기</Button>
        </div>
      )}
      {stops.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 flex-1 basis-48 break-keep text-sm text-slate-600">
            {done ? "계획한 곳을 모두 돌았어요! 새 여행을 짜 보세요." : left > 0 ? `${left}곳을 더 고르면 떠날 수 있어요.` : `진짜 지구에서는 나라 사이가 모두 약 ${roundKm(total)}km예요.`}
          </p>
          {done ? (
            <Button onClick={() => setTrip([])}>새 여행 짜기</Button>
          ) : (
            next && (
              <Button
                onClick={() => {
                  setPanel(null);
                  rideToLandmark(next);
                }}
              >
                {been.length ? `다음: ${next.name}` : "여행 떠나기"}
              </Button>
            )
          )}
        </div>
      )}
      {!done && (
        <div className="mt-5">
          <h3 className="mb-2 font-bold text-ink">명소 더하기</h3>
          {full ? (
            <p className="text-sm text-slate-600">{TRIP_MAX}곳을 다 골랐어요. 다른 곳을 넣으려면 하나를 빼 주세요.</p>
          ) : (
            <>
              <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="명소 찾기" placeholder="명소나 나라 이름으로 찾기 (예: 이집트)" className={INPUT} />
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {hits.map(({ l }) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      setTrip([...trip, l.id]);
                      setQ("");
                    }}
                    className="flex min-h-14 items-center gap-3 rounded-xl border border-slate-200 px-3 py-2 text-left hover:border-accent hover:bg-slate-50"
                  >
                    <span className="text-2xl">{l.emoji}</span>
                    <span className="min-w-0 flex-1 break-keep">
                      <span className="block font-bold leading-tight text-ink">{l.name}</span>
                      <span className="block text-sm text-slate-600">
                        {l.flag} {l.city}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              {q.trim() && !hits.length && <p className="py-3 text-sm text-slate-600">찾는 명소가 없어요. 다른 말로 찾아보세요.</p>}
            </>
          )}
        </div>
      )}
    </Modal>
  );
}
