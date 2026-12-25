"use client";

import { useState } from "react";
import { STUDY_SEATS } from "@/components/scene/layout";
import { teleportRequest } from "@/components/scene/Player";
import { STUDY_REWARDS, useStudy, type StudyDuration } from "@/lib/study";
import { useStore } from "@/lib/store";
import { Button, Modal } from "./Modal";

const DURATIONS: { min: StudyDuration; label: string; desc: string }[] = [
  { min: 5, label: "5분 가볍게", desc: "빠른 집중 체험" },
  { min: 25, label: "25분 뽀모도로", desc: "가장 인기 있는 공부 시간" },
  { min: 50, label: "50분 딥워크", desc: "깊은 몰입 · 큰 보상" },
];

const SUBJECT_PRESETS = ["영어 공부", "파이썬 코딩", "독서", "과제·업무", "자격증"];

export function StudyPanel() {
  const studyMinutes = useStore((s) => s.studyMinutes);
  const studySessions = useStore((s) => s.studySessions);
  const setPanel = useStore((s) => s.setPanel);
  const startStudy = useStudy((s) => s.startStudy);
  const mode = useStudy((s) => s.mode);
  const stop = useStudy((s) => s.stop);

  const [duration, setDuration] = useState<StudyDuration>(25);
  const [subject, setSubject] = useState("영어 공부");
  const [seatIdx, setSeatIdx] = useState(0);

  const begin = () => {
    const seat = STUDY_SEATS[seatIdx] ?? STUDY_SEATS[0];
    teleportRequest.current = [seat.pos[0], seat.pos[1]];
    startStudy(seat.id, duration, subject);
    setPanel(null);
  };

  return (
    <Modal title="📖 3D 뽀모도로 독서실">
      <div className="space-y-4">
        <div className="flex justify-center gap-4 rounded-2xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">
          <span>⏱️ 누적 집중 {studyMinutes}분</span>
          <span>✅ 완료 {studySessions}회</span>
        </div>

        <p className="text-sm text-slate-600">
          책상에 앉아 타이머를 켜면 아바타 머리 위에 <b>집중 시간</b>이 표시돼요. 다른 학생들과 함께 화면을 켜 두고 공부해 보세요!
        </p>

        <div>
          <label className="block text-xs font-bold text-slate-600">무엇을 공부할까요?</label>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {SUBJECT_PRESETS.map((p) => (
              <button
                key={p}
                onClick={() => setSubject(p)}
                className={`rounded-full px-3 py-1 text-xs font-semibold pointer-coarse:min-h-10 pointer-coarse:px-4 pointer-coarse:text-sm ${
                  subject === p ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            maxLength={16}
            placeholder="직접 입력 (예: 토익 단어)"
            className="mt-2 w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-base outline-none focus:border-amber-400 pointer-fine:text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600">집중 시간</label>
          <div className="mt-1.5 grid gap-2 sm:grid-cols-3">
            {DURATIONS.map((d) => (
              <button
                key={d.min}
                onClick={() => setDuration(d.min)}
                className={`rounded-2xl border-2 p-3 text-left transition ${
                  duration === d.min ? "border-amber-500 bg-amber-50" : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="font-bold text-slate-800">{d.label}</div>
                <div className="text-xs text-slate-500">{d.desc}</div>
                <div className="mt-1 text-xs font-extrabold text-amber-600">완주 보상 🪙 +{STUDY_REWARDS[d.min]}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600">좌석 선택</label>
          <div className="mt-1.5 flex gap-2">
            {STUDY_SEATS.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setSeatIdx(i)}
                className={`flex-1 rounded-xl border-2 py-2 text-sm font-bold ${
                  seatIdx === i ? "border-sky-500 bg-sky-50 text-sky-800" : "border-slate-200 text-slate-600"
                }`}
              >
                🪑 {i + 1}번
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          {mode === "study" && (
            <Button variant="ghost" onClick={() => stop()}>
              진행 중인 타이머 멈추기
            </Button>
          )}
          <Button onClick={begin}>🪑 자리에 앉아 집중 시작</Button>
        </div>
      </div>
    </Modal>
  );
}
