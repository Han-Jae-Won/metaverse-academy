"use client";

import { useState } from "react";
import { nearestMonster } from "@/components/scene/Monsters";
import { MASTER_BONUS, MONSTER_REWARD, REVIEW_DAYS, monsterName, useMonsters, useReview, type Monster } from "@/lib/review";
import { useStore } from "@/lib/store";
import { Button, Modal } from "./Modal";
import { QuestionText } from "./QuestionText";
import { Choices, mixChoices } from "./Quiz";

/** Starts with the monster you walked up to; after a round you can go on to the next one. */
export function MonsterPanel() {
  const { waiting } = useMonsters();
  const setPanel = useStore((s) => s.setPanel);
  const [m, setM] = useState<Monster | undefined>(() => {
    const near = nearestMonster();
    return waiting.find((x) => x.key === near?.key) ?? waiting[0];
  });
  const left = waiting.filter((x) => x.key !== m?.key);

  if (!m)
    return (
      <Modal title="👾 복습 몬스터">
        <p className="py-6 text-center text-slate-600">지금은 복습할 몬스터가 없어요.</p>
      </Modal>
    );
  return (
    <Modal title={`👾 ${monsterName(m.kind)}의 도전!`}>
      <Battle key={m.key} m={m} left={left.length} onNext={() => setM(left[0])} onClose={() => setPanel(null)} />
    </Modal>
  );
}

function Battle({ m, left, onNext, onClose }: { m: Monster; left: number; onNext: () => void; onClose: () => void }) {
  const [q] = useState(() => mixChoices(m.q));
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;
  const won = picked === q.answer;
  const wins = m.step + (won ? 1 : 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-2xl bg-violet-50 p-3">
        <span className={`text-5xl ${done ? "" : "animate-bounce"}`}>{!done ? "👾" : won ? (m.last ? "🏆" : "💫") : "😈"}</span>
        <div className="min-w-0 break-keep">
          <div className="font-bold text-violet-900">
            {!done ? "전에 틀렸던 문제야. 이번엔 맞힐 수 있을까?" : won ? (m.last ? "으악, 이제 너한테는 못 당하겠어!" : "졌다! 더 세져서 돌아올게!") : "히히, 아직은 내가 이겼지!"}
          </div>
          <div className="text-sm text-violet-700">
            {m.from} · 이긴 횟수 {done && !won ? 0 : wins}/{REVIEW_DAYS.length}
          </div>
        </div>
      </div>
      <QuestionText q={q} answered={done} />
      <Choices
        q={q}
        picked={picked}
        onPick={(i) => {
          setPicked(i);
          const review = useReview.getState();
          if (i === q.answer) review.beat(m.q);
          else review.miss(m.q);
        }}
      />
      {done && (
        <div className={`rounded-xl p-3 ${won ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>
          <div className="font-semibold">
            {!won
              ? `아쉬워요. 정답은 ${String.fromCharCode(65 + q.answer)}예요. ${REVIEW_DAYS[0]}일 뒤에 다시 도전해요.`
              : m.last
                ? `완전 정복! 🪙 +${MONSTER_REWARD + MASTER_BONUS} 이 문제는 이제 완전히 내 것이에요.`
                : `정답이에요! 🪙 +${MONSTER_REWARD} ${REVIEW_DAYS[wins]}일 뒤에 한 번 더 만나요.`}
          </div>
          {q.explain && <div className="mt-1 text-sm">{q.explain}</div>}
        </div>
      )}
      {done && (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            캠퍼스로
          </Button>
          {left > 0 && <Button onClick={onNext}>다음 몬스터 ({left}마리 남음)</Button>}
        </div>
      )}
    </div>
  );
}
