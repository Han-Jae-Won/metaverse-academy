"use client";

import { useEffect, useRef, useState } from "react";
import { download, toPng } from "@/lib/cardArt";
import { courseList, useContent } from "@/lib/content-client";
import { LANDMARKS, REGION_INK } from "@/lib/landmarks";
import { drawLearnCard } from "@/lib/learnCard";
import { inviteUrl, shareLink } from "@/lib/share";
import { useStore } from "@/lib/store";
import { Button } from "./Modal";

/** Finished lessons and landmark stamps on one picture, to show the family. */
export function LearnCardView({ onBack }: { onBack: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const name = useStore((s) => s.name) || "학생";
  const completed = useStore((s) => s.completedLessons);
  const certs = useStore((s) => s.certificates);
  const stamps = useStore((s) => s.stamps);
  const content = useContent((s) => s.content);
  const showToast = useStore((s) => s.showToast);

  const all = courseList(content);
  const courses = all
    .map((c) => ({ title: c.title, all: c.lessons.length, certified: !!certs[c.id], lessons: c.lessons.filter((l) => completed[l.id]).map((l) => l.title) }))
    .filter((c) => c.lessons.length);
  const got = LANDMARKS.filter((l) => stamps.includes(l.id));
  const empty = !courses.length && !got.length;

  useEffect(() => {
    if (empty) return;
    void drawLearnCard(ref.current!, {
      name,
      date: new Date().toLocaleDateString("ko-KR", { dateStyle: "long" }),
      lessonsDone: courses.reduce((n, c) => n + c.lessons.length, 0),
      lessonsAll: all.reduce((n, c) => n + c.lessons.length, 0),
      courses,
      stamps: got.map((l) => ({ name: l.name, emoji: l.emoji, ink: REGION_INK[l.region] })),
      stampsAll: LANDMARKS.length,
    }).then(() => setReady(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the lists are rebuilt on every render from these
  }, [name, completed, certs, stamps, content]);

  const image = (then: (b: Blob) => void) => toPng(ref.current!).then(then, () => showToast("그림을 만들지 못했어요. 다시 해 주세요."));
  return (
    <div className="space-y-4">
      {empty ? (
        <p className="break-keep py-6 text-center text-slate-600">아직 비어 있어요. 강의를 하나 끝내거나 명소에서 도장을 받으면 여기에 모여요.</p>
      ) : (
        <>
          <p className="break-keep text-slate-600">끝낸 강의와 모은 도장을 한 장에 담았어요. 저장해서 가족에게 보여 주세요.</p>
          <canvas ref={ref} role="img" aria-label="배운 것 카드" className="mx-auto max-h-[55dvh] max-w-full rounded-xl shadow-lg" />
        </>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" onClick={onBack}>
          돌아가기
        </Button>
        {!empty && (
          <>
            <Button
              variant="ghost"
              disabled={!ready}
              onClick={() =>
                image((b) =>
                  shareLink({
                    title: "배운 것 카드",
                    text: `${name}의 배운 것 카드예요. 메타버스 학원에서 이만큼 배웠어요!`,
                    url: inviteUrl(useStore.getState().hallId),
                    file: new File([b], "learned.png", { type: "image/png" }),
                  }),
                )
              }
            >
              공유
            </Button>
            <Button disabled={!ready} onClick={() => image((b) => download(b, `배운것카드_${name}.png`))}>
              그림으로 저장
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
