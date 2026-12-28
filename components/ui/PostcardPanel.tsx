"use client";

import { useEffect, useRef, useState } from "react";
import { usePhoto, takePhoto } from "@/components/scene/PhotoBooth";
import { useAdventure } from "@/lib/adventure";
import { download } from "@/lib/cardArt";
import { LANDMARKS, type Landmark } from "@/lib/landmarks";
import { ALBUM_MAX, CARD_STYLES, MESSAGE_MAX, POSTCARD_REWARD, hasStyle, rewardPostcard, styleItem } from "@/lib/postcard";
import { addCard } from "@/lib/postcardAlbum";
import { drawPostcard } from "@/lib/postcardArt";
import { inviteUrl, shareLink } from "@/lib/share";
import { shortBy, shortMessage } from "@/lib/purchase";
import { today, useStore } from "@/lib/store";
import { walkWith } from "@/lib/walks";
import { BuyResult } from "./BuyConfirm";
import { Button, Modal } from "./Modal";
import { PICKED, PickedMark } from "./Picked";

export function downloadImage(image: Blob, name: string) {
  download(image, `엽서_${name}.jpg`);
}

export function sharePostcard(image: Blob, l: Landmark) {
  return shareLink({
    title: `${l.name} 엽서`,
    text: `💌 메타버스 학원에서 ${l.emoji} ${l.name}에 다녀왔어요! 같이 세계 여행하자.`,
    url: inviteUrl(useStore.getState().hallId),
    file: new File([image], "postcard.jpg", { type: "image/jpeg" }),
  });
}

/** Turns the picture just taken at a landmark into a postcard. */
export function PostcardPanel() {
  const shot = usePhoto((s) => s.shot);
  const l = LANDMARKS.find((x) => x.id === shot?.landmarkId);
  if (!shot || !l) return null;
  return <Maker key={shot.url} url={shot.url} l={l} />;
}

function Maker({ url, l }: { url: string; l: Landmark }) {
  const name = useStore((s) => s.name) || "학생";
  const coins = useStore((s) => s.coins);
  const owned = useStore((s) => s.owned);
  const buy = useStore((s) => s.buy);
  const setPanel = useStore((s) => s.setPanel);
  const showToast = useStore((s) => s.showToast);
  const stamped = useStore((s) => s.stamps.includes(l.id));
  const rewarded = useAdventure((s) => s.postcards.includes(l.id));
  const walk = walkWith(l.id);
  const walked = useAdventure((s) => !!walk && !!s.walkDays[walk.id]);
  const [styleId, setStyleId] = useState(CARD_STYLES[0].id);
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [bought, setBought] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const style = CARD_STYLES.find((s) => s.id === styleId)!;
  const short = shortBy(coins, style.price);
  const mine = hasStyle(style, owned);
  const phrases = l.phrases.filter((p) => p.en.length <= MESSAGE_MAX);

  useEffect(() => {
    const img = new Image();
    img.onload = () => setPhoto(img);
    img.src = url;
  }, [url]);

  const text = { place: l.name, city: l.city, flag: l.flag, emoji: l.emoji, name, date: today().replaceAll("-", "."), message: message.trim(), stamped, walk: walk && walked ? `${walk.emoji} ${walk.name}` : undefined };
  const words = JSON.stringify(text);
  useEffect(() => {
    if (!photo) return;
    let old = false;
    // drawn aside first, so a slow font never lets an earlier version land on top
    const next = document.createElement("canvas");
    void drawPostcard(next, photo, style, JSON.parse(words)).then(() => {
      const cv = canvas.current;
      if (old || !cv) return;
      cv.width = next.width;
      cv.height = next.height;
      cv.getContext("2d")!.drawImage(next, 0, 0);
    });
    return () => {
      old = true;
    };
  }, [photo, style, words]);

  /** Draws the card as it is written now, not as the preview last showed it. */
  const image = async () => {
    const cv = document.createElement("canvas");
    await drawPostcard(cv, photo!, style, text);
    return new Promise<Blob>((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error("no image"))), "image/jpeg", 0.9));
  };
  const withImage = async (job: (b: Blob) => unknown) => {
    setBusy(true);
    try {
      await job(await image());
    } catch {
      showToast("엽서를 저장하지 못했어요. 파일로 받기를 눌러 주세요.");
    }
    setBusy(false);
  };
  const keep = () =>
    withImage(async (b) => {
      if ((await addCard({ landmarkId: l.id, at: today(), image: b })) === "full") {
        showToast(`엽서첩이 가득 찼어요(${ALBUM_MAX}장). 엽서첩에서 안 보는 엽서를 지워 주세요.`);
        return;
      }
      setPanel("album");
      if (!rewardPostcard(l)) showToast("💌 엽서첩에 넣었어요");
    });

  return (
    <Modal title="💌 엽서 만들기">
      <div className="space-y-4">
        <canvas ref={canvas} role="img" aria-label={`${l.name} 엽서 미리보기`} className="mx-auto block max-h-[46dvh] max-w-full rounded-lg shadow-lg" />

        <div>
          <h3 className="mb-2 text-sm font-bold text-ink">엽서 틀</h3>
          <div className="-mx-2 flex gap-3 overflow-x-auto px-2 pb-2 pt-2" role="radiogroup" aria-label="엽서 틀">
            {CARD_STYLES.map((s) => (
              <button
                key={s.id}
                role="radio"
                aria-checked={s.id === styleId}
                onClick={() => setStyleId(s.id)}
                className={`relative flex min-h-16 shrink-0 flex-col items-center justify-center rounded-xl border-2 px-3 py-1.5 text-sm font-semibold ${s.id === styleId ? PICKED : "border-slate-200 text-slate-600 hover:border-slate-300"}`}
              >
                {s.id === styleId && <PickedMark />}
                <span className="mb-1 h-5 w-9 rounded border-2" style={{ background: s.paper, borderColor: s.accents[0] }} />
                {s.name}
                {!hasStyle(s, owned) && <b className="text-[15px] tabular-nums text-ink">🪙 {s.price}</b>}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-ink" htmlFor="card-message">
            한마디
          </label>
          <input
            id="card-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={MESSAGE_MAX}
            placeholder="엽서에 쓸 말을 적어요"
            className="w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-base outline-none focus:border-accent"
          />
          {phrases.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {phrases.map((p) => (
                <button
                  key={p.en}
                  onClick={() => setMessage(p.en)}
                  title={p.ko}
                  className="rounded-full bg-slate-100 px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-200 pointer-coarse:min-h-10"
                >
                  {p.en}
                </button>
              ))}
            </div>
          )}
        </div>

        {mine ? (
          <div className="flex flex-wrap justify-end gap-2">
            {bought === style.name && (
              <div className="-mt-3 w-full">
                <BuyResult ok>{style.name} 틀을 샀어요! 이제 계속 쓸 수 있어요. 남은 코인은 {coins}개예요.</BuyResult>
              </div>
            )}
            <Button variant="ghost" onClick={() => takePhoto(l.id)}>
              다시 찍기
            </Button>
            <Button variant="ghost" disabled={!photo || busy} onClick={() => withImage((b) => downloadImage(b, l.name))}>
              파일로 받기
            </Button>
            <Button variant="ghost" disabled={!photo || busy} onClick={() => withImage((b) => sharePostcard(b, l))}>
              공유
            </Button>
            <Button disabled={!photo || busy} onClick={keep}>
              엽서첩에 넣기{!rewarded && ` (+${POSTCARD_REWARD})`}
            </Button>
          </div>
        ) : (
          <div>
            <Button
              className="min-h-14 w-full text-lg"
              disabled={short > 0}
              onClick={() => {
                if (buy(styleItem(style.id), style.price)) setBought(style.name);
              }}
            >
              🪙 {style.price} {style.name} 틀 사기
            </Button>
            <BuyResult ok={short ? false : null}>{short ? shortMessage(short, "다른 틀을 골라 보세요.") : `내 코인 ${coins}개. 사고 나면 ${coins - style.price}개 남아요.`}</BuyResult>
          </div>
        )}
      </div>
    </Modal>
  );
}
