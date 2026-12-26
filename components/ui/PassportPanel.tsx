"use client";

import { useEffect, useState } from "react";
import { rideToLandmark } from "@/components/scene/Trip";
import { REGION_BONUS, useAdventure } from "@/lib/adventure";
import { LANDMARKS, REGIONS, REGION_INK, type Landmark, type Region } from "@/lib/landmarks";
import { ALBUM_MAX, POSTCARD_REWARD } from "@/lib/postcard";
import { deleteCard, listCards, type SavedCard } from "@/lib/postcardAlbum";
import { useStore } from "@/lib/store";
import { LearnCardView } from "./LearnCardView";
import { Button, Modal, ProgressBar } from "./Modal";
import { WalkList } from "./Walks";
import { downloadImage, sharePostcard } from "./PostcardPanel";

const shortDay = (day: string) => day.slice(2).replaceAll("-", ".");

/** An ink stamp, a little crooked like a real one. */
export function InkStamp({ l, day, fresh }: { l: Landmark; day?: string; fresh?: boolean }) {
  const tilt = ([...l.id].reduce((n, c) => n + c.charCodeAt(0), 0) % 25) - 12;
  return (
    <span className="inline-block" style={{ rotate: `${tilt}deg` }}>
      <span
        className={`flex h-[5.5rem] w-[5.5rem] flex-col items-center justify-center rounded-full border-[3px] outline outline-1 -outline-offset-[7px] ${fresh ? "stamp-in" : ""}`}
        style={{ color: REGION_INK[l.region], borderColor: REGION_INK[l.region], outlineColor: REGION_INK[l.region] }}
      >
        <span className="text-2xl leading-none">{l.emoji}</span>
        <span className="mt-1 line-clamp-2 max-w-[4.4rem] break-keep text-center text-[11px] [overflow-wrap:anywhere] font-extrabold leading-tight">{l.name}</span>
        {day && <span className="text-[10px] font-semibold tabular-nums leading-tight">{shortDay(day)}</span>}
      </span>
    </span>
  );
}

/** The passport: stamps by continent, themed walks, and the album of postcards. */
export function PassportPanel({ tab }: { tab: "passport" | "album" }) {
  const setPanel = useStore((s) => s.setPanel);
  const [card, setCard] = useState(false);
  const [walks, setWalks] = useState(false);
  const now = walks ? "walks" : tab;
  if (card)
    return (
      <Modal title="배운 것 카드">
        <LearnCardView onBack={() => setCard(false)} />
      </Modal>
    );
  return (
    <Modal title="🛂 내 여권">
      <div className="mb-4 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1" role="tablist">
        {(
          [
            ["passport", "여권 도장"],
            ["walks", "산책 코스"],
            ["album", "엽서첩"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={now === id}
            onClick={() => {
              setWalks(id === "walks");
              if (id !== "walks") setPanel(id);
            }}
            className={`min-h-11 rounded-lg font-semibold transition ${now === id ? "bg-white text-ink shadow-sm" : "text-slate-600 hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {now === "walks" ? (
        <WalkList
          onGo={(l) => {
            if (useStore.getState().nearby === `landmark:${l.id}`) return setPanel(`landmark:${l.id}`);
            setPanel(null);
            rideToLandmark(l);
          }}
        />
      ) : now === "passport" ? (
        <Stamps />
      ) : (
        <Album />
      )}
      {now === "passport" && (
        <Button variant="ghost" className="mt-4 w-full" onClick={() => setCard(true)}>
          배운 것 카드 만들기
        </Button>
      )}
    </Modal>
  );
}

function Stamps() {
  const stamps = useStore((s) => s.stamps);
  const setPanel = useStore((s) => s.setPanel);
  const nearby = useStore((s) => s.nearby);
  const days = useAdventure((s) => s.stampDays);
  const quizDone = useAdventure((s) => s.quizDone);
  const got = LANDMARKS.filter((l) => stamps.includes(l.id));
  const here = LANDMARKS.find((l) => `landmark:${l.id}` === nearby);
  // open at the continent you are on, or the one you last collected in
  const [region, setRegion] = useState<Region>(() => {
    const last = LANDMARKS.find((l) => l.id === stamps[stamps.length - 1]);
    return (here ?? last)?.region ?? REGIONS[0].id;
  });
  const [picked, setPicked] = useState<string | null>(null);
  const places = LANDMARKS.filter((l) => l.region === region);
  const count = (r: Region) => got.filter((l) => l.region === r).length;
  const left = places.length - count(region);
  const place = places.find((l) => l.id === picked);
  const regionName = REGIONS.find((r) => r.id === region)!.name;

  return (
    <div>
      <div className="mb-1 flex justify-between text-sm font-semibold text-slate-600">
        <span>{got.length === LANDMARKS.length ? "세계 일주 완료!" : "모은 도장"}</span>
        <span className="tabular-nums">
          {got.length} / {LANDMARKS.length}
        </span>
      </div>
      <ProgressBar value={got.length / LANDMARKS.length} />

      <div className="my-4 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        {REGIONS.map((r) => {
          const all = LANDMARKS.filter((l) => l.region === r.id).length;
          return (
            <button
              key={r.id}
              onClick={() => {
                setRegion(r.id);
                setPicked(null);
              }}
              aria-pressed={region === r.id}
              className={`min-h-12 rounded-xl border-2 px-1 py-1 text-sm font-bold ${region === r.id ? "border-accent bg-accent/10 text-ink" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}
            >
              {r.name}
              <span className="block text-xs font-medium tabular-nums">
                {count(r.id) === all ? "🏅 완성" : `${count(r.id)} / ${all}`}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mb-3 break-keep text-sm text-slate-600">
        {left === 0
          ? `${regionName} 도장을 모두 모았어요!`
          : `명소에 가서 퀴즈를 맞히면 도장을 찍어요. ${regionName}에서 ${left}곳을 더 모으면 코인 ${REGION_BONUS}개를 받아요.`}
      </p>

      {place && (
        <div className="sticky top-0 z-10 mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-100 px-4 py-3 shadow-sm">
          <div className="min-w-0">
            <div className="font-bold text-ink">
              {place.emoji} {place.name}
            </div>
            <div className="text-sm text-slate-600">
              {place.flag} {place.city}
              {stamps.includes(place.id)
                ? days[place.id] && ` · ${shortDay(days[place.id])}에 도장`
                : quizDone.includes(place.id)
                  ? " · 퀴즈 통과, 도장만 찍으면 돼요"
                  : ""}
            </div>
          </div>
          <Button
            onClick={() => {
              if (here?.id === place.id) return setPanel(`landmark:${place.id}`);
              setPanel(null);
              rideToLandmark(place);
            }}
          >
            {here?.id === place.id ? "여기 열기" : "가 보기"}
          </Button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-x-1 gap-y-3 rounded-2xl bg-[#faf6ea] px-2 py-4 sm:grid-cols-5">
        {places.map((l) => {
          const has = stamps.includes(l.id);
          return (
            <button
              key={l.id}
              onClick={() => setPicked(l.id)}
              aria-label={`${l.name} ${has ? "도장 받음" : "아직 없음"}`}
              aria-pressed={picked === l.id}
              className={`flex justify-center rounded-xl py-1 ${picked === l.id ? "bg-accent/15" : "hover:bg-black/5"}`}
            >
              {has ? (
                <InkStamp l={l} day={days[l.id]} />
              ) : (
                <span className="flex h-[5.5rem] w-[5.5rem] items-center justify-center rounded-full border-2 border-dashed border-stone-300 px-1">
                  <span className="line-clamp-3 break-keep text-center text-[11px] font-semibold [overflow-wrap:anywhere] leading-tight text-stone-500">{l.name}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Album() {
  const setPanel = useStore((s) => s.setPanel);
  const showToast = useStore((s) => s.showToast);
  const [cards, setCards] = useState<SavedCard[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const [sure, setSure] = useState(false);

  useEffect(() => {
    listCards().then(setCards, () => setFailed(true));
  }, []);

  if (failed) return <p className="py-8 text-center text-slate-600">이 브라우저에서는 엽서첩을 열 수 없어요. 엽서를 만들 때 파일로 받아 주세요.</p>;
  if (!cards) return <p className="py-8 text-center text-slate-500">엽서를 꺼내는 중이에요</p>;
  if (!cards.length)
    return (
      <div className="py-6 text-center">
        <p className="mb-4 break-keep text-slate-600">
          아직 엽서가 없어요. 명소에서 기념사진을 찍어 첫 엽서를 만들어 보세요. 명소마다 첫 엽서에 코인 {POSTCARD_REWARD}개를 드려요.
        </p>
        <Button onClick={() => setPanel("travel")}>명소 고르기</Button>
      </div>
    );

  const card = cards.find((c) => c.id === openId);
  const l = card && LANDMARKS.find((x) => x.id === card.landmarkId);
  if (card && l)
    return (
      <div className="space-y-4">
        <CardImage card={card} name={l.name} className="mx-auto max-h-[58dvh] max-w-full rounded-lg shadow-lg" />
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            variant="ghost"
            onClick={() => {
              setOpenId(null);
              setSure(false);
            }}
          >
            목록으로
          </Button>
          <Button
            variant="ghost"
            onClick={async () => {
              if (!sure) return setSure(true);
              try {
                await deleteCard(card.id);
                setCards(cards.filter((c) => c.id !== card.id));
                setOpenId(null);
              } catch {
                showToast("엽서를 지우지 못했어요. 다시 해 주세요.");
              }
              setSure(false);
            }}
          >
            {sure ? "정말 지울까요?" : "지우기"}
          </Button>
          <Button variant="ghost" onClick={() => downloadImage(card.image, l.name)}>
            파일로 받기
          </Button>
          <Button onClick={() => sharePostcard(card.image, l)}>공유</Button>
        </div>
      </div>
    );

  return (
    <div>
      <p className="mb-3 break-keep text-sm text-slate-600">
        엽서 {cards.length}장 (최대 {ALBUM_MAX}장). 사진은 이 기기에만 저장돼요.
      </p>
      <div className="grid grid-cols-2 items-center gap-3 sm:grid-cols-3">
        {cards.map((c) => {
          const name = LANDMARKS.find((x) => x.id === c.landmarkId)?.name ?? "명소";
          return (
            <button key={c.id} onClick={() => setOpenId(c.id)} className="rounded-lg text-left transition hover:brightness-95">
              <CardImage card={c} name={name} className="w-full rounded-lg shadow" />
              <span className="mt-1 block truncate text-sm font-semibold text-ink">{name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CardImage({ card, name, className }: { card: SavedCard; name: string; className: string }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const u = URL.createObjectURL(card.image);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [card.image]);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={`${name} 엽서`} className={className} />;
}
