"use client";

import { useEffect, useState } from "react";
import { Bookmark, Languages, Volume2 } from "lucide-react";
import { isHeavy } from "@/lib/calmNews";
import { cachedFeed, fetchFeed } from "@/lib/feed-client";
import { FEED_TABS } from "@/lib/feedTabs";
import type { Feed, FeedItem } from "@/lib/feeds";
import { FOREIGN, type Lang } from "@/lib/koreanize";
import { useKorean } from "@/lib/translator";
import { wordsIn } from "@/lib/newsWords";
import { SCRAP_MAX, useNewsroom } from "@/lib/newsroom";
import { speakEn } from "@/lib/speech";
import { LifeQuiz, LifeQuizCard } from "./LifeQuiz";
import { English, ListenBar } from "./Listen";
import { Button, Modal } from "./Modal";
import { MoneyView } from "./MoneyView";
import { DetectiveCard, NewsDetective } from "./NewsDetective";
import { TrendGame, TrendGameCard } from "./TrendGame";
import { WeatherView } from "./WeatherView";

const SCRAPS = "scraps";
const isNews = (id: string) => id.startsWith("news-");

/** One building of the information, trend and news halls: a daily game, tabs, and live information. */
export function FeedPanel({ id, fallbackTitle }: { id: string; fallbackTitle: string }) {
  const [tab, setTab] = useState(id);
  const [playing, setPlaying] = useState(false);
  const [title, setTitle] = useState(() => cachedFeed(id)?.title);
  const tabs = [...((FEED_TABS as Record<string, { id: string; label: string }[]>)[id] ?? (isNews(id) ? [{ id, label: "기사" }] : [])), ...(isNews(id) ? [{ id: SCRAPS, label: "📌 내 스크랩" }] : [])];

  if (playing) {
    const back = () => setPlaying(false);
    return isNews(id) ? <NewsDetective onBack={back} /> : id.startsWith("trend-") ? <TrendGame onBack={back} /> : <LifeQuiz onBack={back} />;
  }
  const play = () => setPlaying(true);
  return (
    <Modal title={tab === SCRAPS ? "📌 내 스크랩" : (title ?? fallbackTitle)} wide>
      <div className="space-y-3">
        {isNews(id) ? <DetectiveCard onStart={play} /> : id.startsWith("trend-") ? <TrendGameCard onStart={play} /> : <LifeQuizCard onStart={play} />}
        {tabs.length > 0 && (
          <div role="tablist" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`min-h-10 shrink-0 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold pointer-coarse:min-h-11 ${tab === t.id ? "bg-ink text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
        {tab === SCRAPS ? <Scraps /> : <LiveFeed key={tab} id={tab} onTitle={setTitle} />}
      </div>
    </Modal>
  );
}

export function LiveFeed({ id, onTitle }: { id: string; onTitle: (t: string) => void }) {
  const [feed, setFeed] = useState<Feed | null>(() => cachedFeed(id));
  const [error, setError] = useState(false);

  useEffect(() => {
    if (feed) return onTitle(feed.title);
    if (error) return;
    let alive = true;
    fetchFeed(id)
      .then((f) => alive && setFeed(f))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [id, feed, error, onTitle]);

  if (!feed && !error) return <p className="py-14 text-center text-lg font-semibold text-slate-600">최신 정보를 가져오는 중이에요</p>;
  if (!feed?.items.length)
    return (
      <div className="py-10 text-center">
        <p className="mb-4 break-keep text-slate-600">{feed?.note ?? "정보를 불러오지 못했어요. 인터넷 연결을 확인해 주세요."}</p>
        <Button
          onClick={() => {
            setFeed(null);
            setError(false);
          }}
        >
          다시 불러오기
        </Button>
      </div>
    );
  return (
    <>
      {feed.old && <p className="break-keep rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">지금은 새 정보를 받지 못해서 앞서 받은 정보를 보여 줘요. 아래 시각을 확인해 주세요.</p>}
      {feed.note && <p className="break-keep rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-700">{feed.note}</p>}
      {id === "weather" ? <WeatherView items={feed.items} /> : id === "money" ? <MoneyView items={feed.items} /> : <ItemList items={feed.items} scrap={isNews(id)} lang={(FOREIGN as Record<string, Lang>)[id]} />}
      <p className="text-right text-xs text-slate-500">
        출처:{" "}
        <a href={feed.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
          {feed.source}
        </a>{" "}
        · {new Date(feed.updatedAt).toLocaleString("ko-KR", { month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })}에 받음
      </p>
    </>
  );
}

function ItemList({ items: given, scrap, lang }: { items: FeedItem[]; scrap: boolean; lang?: Lang }) {
  const { items, ...korean } = useKorean(given, lang);
  const showHeavy = useNewsroom((s) => s.showHeavy);
  const heavy = items.filter((i) => isHeavy(i.title, i.sub, i.ko?.title, i.ko?.sub));
  const shown = showHeavy ? items : items.filter((i) => !heavy.includes(i));
  const [heard, setHeard] = useState<string>();
  const last = heard ?? shown.find((i) => i.speak)?.speak;
  const say = (text: string) => {
    setHeard(text);
    speakEn(text);
  };
  return (
    <>
      {lang && <KoreanBar {...korean} />}
      {heavy.length > 0 && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-1.5 text-sm text-slate-700">
          <span className="break-keep">{showHeavy ? "사건·사고 소식까지 모두 보여 줘요." : `사건·사고 같은 무거운 소식 ${heavy.length}개를 접어 뒀어요.`}</span>
          <button onClick={() => useNewsroom.setState({ showHeavy: !showHeavy })} className="min-h-9 shrink-0 px-2 font-bold pointer-coarse:min-h-11 text-accent hover:underline">
            {showHeavy ? "접기" : "펼치기"}
          </button>
        </div>
      )}
      {!shown.length && <p className="py-8 text-center text-slate-600">지금은 모두 무거운 소식이에요. 다른 탭을 봐 주세요.</p>}
      <ul className="divide-y divide-slate-100">
        {shown.map((it) => (
          <Item key={`${it.badge}${it.title}`} it={it} scrap={scrap} say={say} />
        ))}
      </ul>
      {last && <ListenBar text={last} className="sticky -bottom-6 bg-white pb-3 pt-2 sm:-bottom-7" />}
    </>
  );
}

/** Offers the browser's own translator, and says where the Korean comes from. */
function KoreanBar({ state, progress, start }: Omit<ReturnType<typeof useKorean>, "items">) {
  if (state === "checking") return null;
  if (state === "ask" || state === "failed")
    return (
      <div className="space-y-1.5">
        <Button onClick={start} className="w-full">
          한글로 바꾸기
        </Button>
        <p className="break-keep text-center text-xs text-slate-500">{state === "failed" ? "번역 도구를 받지 못했어요. 인터넷을 확인하고 다시 눌러 주세요." : "처음 한 번은 크롬이 번역 도구를 내려받아서 조금 걸려요."}</p>
      </div>
    );
  return (
    <p aria-live="polite" className="break-keep rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-700">
      {state === "none"
        ? "이 브라우저에는 자동 번역이 없어요. 컴퓨터 크롬으로 열면 한글로 바꿀 수 있어요."
        : state === "loading"
        ? `번역 도구를 내려받는 중이에요. ${Math.round(progress * 100)}%`
        : state === "working"
          ? "한글로 바꾸는 중이에요."
          : "크롬이 자동으로 옮긴 한글이라 어색하거나 틀릴 수 있어요. 작은 글씨가 원래 말이에요."}
    </p>
  );
}

const ICON = "flex h-9 w-9 items-center justify-center rounded-full text-accent hover:bg-slate-100 pointer-coarse:h-11 pointer-coarse:w-11";

function Item({ it, scrap, say }: { it: FeedItem; scrap: boolean; say: (text: string) => void }) {
  const kept = useNewsroom((s) => s.scraps.some((x) => x.link === it.link));
  const words = it.speak ? wordsIn(it.speak) : [];
  const text = (s: string) => (it.speak ? <English>{s}</English> : s);
  return (
    <li className="flex items-start gap-3 py-5 leading-relaxed">
      {it.badge && <div className="min-w-11 shrink-0 rounded-xl bg-slate-100 px-2 py-1 text-center text-sm font-extrabold tabular-nums text-slate-700">{it.badge}</div>}
      {it.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={it.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-14 w-20 shrink-0 rounded-lg object-cover max-sm:w-14" />
      )}
      <div className="min-w-0 flex-1">
        {it.link ? (
          <a href={it.link} target="_blank" rel="noopener noreferrer" className="-my-2.5 block py-2.5 font-semibold text-ink [overflow-wrap:anywhere] hover:text-accent hover:underline">
            {it.ko?.title ?? text(it.title)}
          </a>
        ) : (
          <div className="font-semibold text-ink">{it.ko?.title ?? text(it.title)}</div>
        )}
        {it.ko?.title && <div className="mt-1 text-[13px] text-slate-600 [overflow-wrap:anywhere]">{text(it.title)}</div>}
        {it.sub && <div className="mt-1.5 line-clamp-3 text-[15px] text-slate-600">{it.ko?.sub ?? text(it.sub)}</div>}
        {it.meta && <div className="mt-1 text-[13px] text-slate-600">{it.meta}</div>}
        {!!it.more?.length && (
          <ul className="mt-1 space-y-0.5 text-sm">
            {it.more.map((m) => (
              <li key={m.link} className="truncate">
                <a href={m.link} target="_blank" rel="noopener noreferrer" className="text-slate-600 hover:text-accent hover:underline">
                  · {m.ko ?? m.title}
                </a>
              </li>
            ))}
          </ul>
        )}
        {it.korean && (
          <a href={it.korean.link} target="_blank" rel="noopener noreferrer" className="mt-1.5 block break-keep rounded-lg bg-slate-100 px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-200">
            🇰🇷 {it.korean.title}
          </a>
        )}
        {words.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {words.map((w) => (
              <button key={w.en} onClick={() => say(w.en)} className="rounded-lg bg-slate-100 px-2 py-1 text-sm text-slate-700 hover:bg-slate-200 pointer-coarse:min-h-9">
                <b lang="en" className="text-ink">
                  {w.en}
                </b>{" "}
                {w.ko}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="-mr-2 flex shrink-0 flex-col items-center sm:flex-row">
        {it.speak && (
          <button onClick={() => say(it.speak!)} className={ICON} aria-label="영어로 듣기">
            <Volume2 size={19} />
          </button>
        )}
        {it.foreign && !(it.ko?.title && it.ko.sub) && (
          <a href={`https://translate.google.com/?sl=auto&tl=ko&op=translate&text=${encodeURIComponent([it.title, it.sub].filter(Boolean).join("\n"))}`} target="_blank" rel="noopener noreferrer" className={ICON} aria-label="한국어로 번역해 보기" title="한국어로 번역해 보기">
            <Languages size={18} />
          </a>
        )}
        {scrap && it.link && (
          <button onClick={() => useNewsroom.getState().toggleScrap({ title: it.title, sub: it.speak ? undefined : it.sub, link: it.link! })} className={ICON} aria-pressed={kept} aria-label={kept ? "스크랩에서 빼기" : "스크랩하기"}>
            <Bookmark size={18} fill={kept ? "currentColor" : "none"} />
          </button>
        )}
      </div>
    </li>
  );
}

function Scraps() {
  const scraps = useNewsroom((s) => s.scraps);
  if (!scraps.length) return <p className="break-keep py-12 text-center text-slate-600">마음에 드는 기사 옆의 책갈피를 누르면 여기에 모여요. {SCRAP_MAX}개까지 담을 수 있어요.</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {scraps.map((s) => (
        <li key={s.link} className="flex items-center gap-3 py-3">
          <div className="min-w-0 flex-1">
            <a href={s.link} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink [overflow-wrap:anywhere] hover:text-accent hover:underline">
              {s.title}
            </a>
            <div className="text-xs text-slate-500">
              {s.sub && `${s.sub} · `}
              {s.day.replaceAll("-", ".")}에 담음
            </div>
          </div>
          <button onClick={() => useNewsroom.getState().toggleScrap(s)} className={ICON} aria-label="스크랩에서 빼기">
            <Bookmark size={18} fill="currentColor" />
          </button>
        </li>
      ))}
    </ul>
  );
}
