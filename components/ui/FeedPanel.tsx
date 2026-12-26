"use client";

import { useEffect, useState } from "react";
import { speakEn } from "@/lib/speech";
import { Modal } from "./Modal";
import { English, ListenBar } from "./Listen";

type FeedItem = { title: string; sub?: string; link?: string; image?: string; meta?: string; badge?: string; speak?: string };
type Feed = { title: string; source: string; sourceUrl: string; updatedAt: string; items: FeedItem[]; note?: string };

const cache = new Map<string, { at: number; feed: Feed }>();

/** Live information pulled from the web through /api/feed/<id>. */
export function FeedPanel({ id, fallbackTitle }: { id: string; fallbackTitle: string }) {
  const hit = cache.get(id);
  const [feed, setFeed] = useState<Feed | null>(hit && Date.now() - hit.at < 300_000 ? hit.feed : null);
  const [error, setError] = useState<string | null>(null);
  const [heard, setLast] = useState<string>();
  const last = heard ?? feed?.items.find((i) => i.speak)?.speak;

  useEffect(() => {
    if (feed) return;
    let alive = true;
    fetch(`/api/feed/${id}`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error ?? "불러오지 못했어요");
        return j as Feed;
      })
      .then((f) => {
        cache.set(id, { at: Date.now(), feed: f });
        if (alive) setFeed(f);
      })
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [id, feed]);

  return (
    <Modal title={feed?.title ?? fallbackTitle} wide>
      {!feed && !error && <div className="py-16 text-center text-lg font-semibold text-slate-500">최신 정보를 가져오는 중... ⏳</div>}
      {error && <div className="py-16 text-center text-lg font-semibold text-rose-500">😢 {error}</div>}
      {feed && (
        <div className="space-y-3">
          {feed.note && <p className="rounded-xl bg-sky-50 px-3 py-2 text-sm text-sky-900">{feed.note}</p>}
          <ul className="divide-y divide-slate-100">
            {feed.items.map((it, i) => (
              <li key={i} className="flex items-start gap-3 py-3">
                {it.badge && (
                  <div className="min-w-12 shrink-0 rounded-xl bg-slate-100 px-2 py-1 text-center text-sm font-extrabold text-slate-700">{it.badge}</div>
                )}
                {it.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-14 w-20 shrink-0 rounded-lg object-cover" />
                )}
                <div className="min-w-0 flex-1">
                  {it.link ? (
                    <a href={it.link} target="_blank" rel="noopener noreferrer" className="font-semibold text-slate-800 hover:text-indigo-600 hover:underline">
                      {it.speak ? <English>{it.title}</English> : it.title}
                    </a>
                  ) : (
                    <div className="font-semibold text-slate-800">{it.speak ? <English>{it.title}</English> : it.title}</div>
                  )}
                  {it.sub && <div className="mt-0.5 line-clamp-2 text-sm text-slate-500">{it.speak ? <English>{it.sub}</English> : it.sub}</div>}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  {it.speak && (
                    <button
                      onClick={() => {
                        setLast(it.speak!);
                        speakEn(it.speak!);
                      }}
                      className="rounded-full bg-white px-2 py-1 text-sm shadow hover:bg-sky-100"
                      aria-label="영어로 듣기"
                    >
                      🔊
                    </button>
                  )}
                  {it.meta && <span className="whitespace-nowrap text-xs text-slate-400">{it.meta}</span>}
                </div>
              </li>
            ))}
          </ul>
          {last && <ListenBar text={last} className="sticky bottom-0 bg-white py-2" />}
          <p className="text-right text-xs text-slate-400">
            출처:{" "}
            <a href={feed.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
              {feed.source}
            </a>{" "}
            · {new Date(feed.updatedAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })} 기준
          </p>
        </div>
      )}
    </Modal>
  );
}
