"use client";

import { useState } from "react";
import { Keyboard, MessageCircle, Move, Smartphone, Eye, X } from "lucide-react";

/** Illustrated controls guide split by Mobile and Desktop for 이동 · 둘러보기 · 말 걸기. */
export function ControlsModal({ onClose }: { onClose: () => void }) {
  const [device, setDevice] = useState<"phone" | "pc">(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches) return "phone";
    return "pc";
  });

  return (
    <div
      role="dialog"
      aria-label="움직이는 법"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-ink">움직이는 법</h2>
          <button
            onClick={onClose}
            aria-label="닫기"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 text-sm font-semibold">
          <button
            onClick={() => setDevice("phone")}
            className={`flex min-h-10 items-center justify-center gap-1.5 rounded-lg transition ${
              device === "phone" ? "bg-white text-ink shadow-sm" : "text-slate-500"
            }`}
          >
            <Smartphone size={16} /> 휴대전화
          </button>
          <button
            onClick={() => setDevice("pc")}
            className={`flex min-h-10 items-center justify-center gap-1.5 rounded-lg transition ${
              device === "pc" ? "bg-white text-ink shadow-sm" : "text-slate-500"
            }`}
          >
            <Keyboard size={16} /> 컴퓨터
          </button>
        </div>

        {device === "phone" ? (
          <div className="space-y-3 text-sm text-slate-700">
            <Row icon={<Move size={20} className="text-sky-600" />} title="이동">
              왼쪽 아래를 누른 채 밀면 걸어요. 테두리 밖까지 끝까지 밀면 달려요.
            </Row>
            <Row icon={<Eye size={20} className="text-emerald-600" />} title="둘러보기">
              가고 싶은 바닥이나 오른쪽 위 지도를 톡 누르면 그곳으로 바로 뛰어가요.
            </Row>
            <Row icon={<MessageCircle size={20} className="text-amber-600" />} title="말 걸기 · 들어가기">
              건물은 문까지 걸어가면 바로 들어가요. 빛나는 원이나 주민 앞에서는 아래에 뜨는 큰 버튼을 눌러요.
            </Row>
          </div>
        ) : (
          <div className="space-y-3 text-sm text-slate-700">
            <Row icon={<Move size={20} className="text-sky-600" />} title="이동">
              <b>WASD</b> 또는 <b>방향키</b>로 걸어요. <b>Shift</b>를 누른 채 움직이면 달려요.
            </Row>
            <Row icon={<Eye size={20} className="text-emerald-600" />} title="둘러보기">
              바닥을 클릭하면 그곳으로 이동해요. <b>M</b> 키로 지도를 열고 접어요.
            </Row>
            <Row icon={<MessageCircle size={20} className="text-amber-600" />} title="말 걸기 · 들어가기">
              건물은 문까지 걸어가면 바로 들어가요. 빛나는 원에서는 <b>E</b> 키를 누르고, <b>Enter</b> 키로 채팅해요. <b>1~4</b>는 동작!
            </Row>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-5 min-h-11 w-full rounded-xl bg-ink font-semibold text-white hover:brightness-110"
        >
          알겠어요
        </button>
      </div>
    </div>
  );
}

function Row({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3.5">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
        {icon}
      </span>
      <div className="min-w-0">
        <div className="font-bold text-ink">{title}</div>
        <p className="mt-0.5 break-keep leading-relaxed text-slate-600">{children}</p>
      </div>
    </div>
  );
}
