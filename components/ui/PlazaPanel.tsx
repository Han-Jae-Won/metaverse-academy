"use client";

import { courseList, useContent } from "@/lib/content-client";
import { HALLS, otherHall } from "@/lib/halls";
import { progressOf, useStore } from "@/lib/store";
import { Button, Modal, ProgressBar } from "./Modal";

export function PlazaPanel() {
  const hallId = useStore((s) => s.hallId);
  const hall = HALLS[hallId];
  const other = otherHall(hallId);
  const content = useContent((s) => s.content);
  const completed = useStore((s) => s.completedLessons);
  const certs = useStore((s) => s.certificates);
  const resetAll = useStore((s) => s.resetAll);
  const setPanel = useStore((s) => s.setPanel);

  return (
    <Modal title={`📋 ${hall.name} 안내판`}>
      <div className="space-y-5 text-slate-700">
        <section>
          <h3 className="mb-2 font-bold">이렇게 공부해요</h3>
          <ol className="list-inside list-decimal space-y-1">
            <li>{hall.courseBuilding.emoji} {hall.courseBuilding.label}에 들어가 강의를 듣고 퀴즈를 풀어요.</li>
            <li>모든 강의를 마치면 🎓 수료증 홀에서 기말 시험({Math.round(content.settings.finalPassRatio * 100)}점 이상)을 봐요.</li>
            <li>합격하면 수료증을 받아요! 이미지로 저장할 수 있어요.</li>
          </ol>
        </section>
        <section>
          <h3 className="mb-2 font-bold">쉬는 시간엔</h3>
          <p>🎮 게임존에서 미니게임 5가지를 하고, 모은 코인으로 🛍️ 상점에서 모자와 색을 사서 꾸며 보세요. ✈️ 명소 가기로 세계 명소를 구경하고 여권 도장도 모아 보세요. {other.emoji} {other.name}은 캠퍼스 왼쪽 아래 문으로 갈 수 있어요.</p>
        </section>
        <section className="rounded-2xl bg-slate-50 p-4">
          <h3 className="mb-2 font-bold">조작법</h3>
          <ul className="grid gap-1 text-sm sm:grid-cols-2">
            <li>⌨️ WASD / 방향키: 이동</li>
            <li>⇧ Shift: 달리기</li>
            <li>🖱️ 바닥 클릭·터치: 그곳으로 이동</li>
            <li>E: 건물 입장</li>
            <li>Enter: 채팅</li>
            <li>M: 미니맵 열기/접기 (지도 누르면 이동)</li>
            <li>1 👋 2 🦘 3 🌀 4 👏: 동작</li>
            <li>Esc: 창 닫기</li>
          </ul>
        </section>
        <section>
          <h3 className="mb-2 font-bold">내 진도</h3>
          <div className="space-y-3">
            {courseList(content).map((c) => {
              const p = progressOf(c.id, completed);
              return (
                <div key={c.id}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>
                      {c.emoji} {c.title} {certs[c.id] && "🎓"}
                    </span>
                    <span>{Math.round(p * 100)}%</span>
                  </div>
                  <ProgressBar value={p} color={p === 1 ? "bg-emerald-500" : "bg-sky-500"} />
                </div>
              );
            })}
          </div>
        </section>
        <div className="flex justify-between border-t border-slate-100 pt-4">
          <button
            className="text-sm text-slate-400 underline hover:text-rose-500"
            onClick={() => {
              if (window.confirm("진도, 코인, 아이템이 모두 지워져요. 처음부터 다시 할까요?")) {
                resetAll();
                window.location.href = "/";
              }
            }}
          >
            처음부터 다시 하기
          </button>
          <Button onClick={() => setPanel(null)}>캠퍼스로</Button>
        </div>
      </div>
    </Modal>
  );
}
