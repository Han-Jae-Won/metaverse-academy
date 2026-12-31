"use client";

import { X } from "lucide-react";
import { useStore } from "@/lib/store";
import { EXTRAS, extrasOf } from "@/lib/extras/list";
import { HALLS } from "@/lib/halls";
import { goToHall } from "@/lib/arrival";

type Card = {
  emoji: string;
  title: string;
  sub: string;
  color: string;
  go: () => void;
};

type Row = {
  label: string;
  cards: Card[];
};

/** Netflix-style horizontal card rows grouped into 영어 · 코딩 · AI · 놀기 · 꾸미기. */
export function ExploreRowsModal({ onClose }: { onClose: () => void }) {
  const setPanel = useStore((s) => s.setPanel);
  const hallId = useStore((s) => s.hallId);

  const openPanel = (p: string) => {
    onClose();
    setPanel(p);
  };

  const openAi = (p: string) => (hallId === "ai" ? openPanel(p) : goToHall("ai", null));
  const openMath = (p: string) => (hallId === "math" ? openPanel(p) : goToHall("math", null));

  const rows: Row[] = [
    {
      label: `${HALLS[hallId].name} 체험`,
      cards: [
        ...extrasOf(hallId).map((e, i) => ({ emoji: e.emoji, title: e.name, sub: e.line, color: i % 2 ? "from-indigo-700 to-sky-900" : "from-teal-700 to-emerald-900", go: () => openPanel(`fun:${e.id}`) })),
        { emoji: "🪁", title: "체험 마당", sub: `모든 관의 활동 ${EXTRAS.length}가지`, color: "from-rose-700 to-orange-800", go: () => openPanel("fun") },
      ],
    },
    {
      label: "영어",
      cards: [
        {
          emoji: "🗣️",
          title: "영어 강의",
          sub: "기초 · 상황별 회화",
          color: "from-sky-700 to-blue-800",
          go: () => (hallId === "conversation" ? openPanel("course") : goToHall("conversation", { kind: "course", start: null })),
        },
        { emoji: "📖", title: "영어 그림책", sub: "듣고 · 고르고 · 말하기", color: "from-indigo-700 to-violet-800", go: () => openPanel("books") },
        { emoji: "🍕", title: "피자 가게", sub: "영어 주문 + 분수", color: "from-orange-700 to-amber-800", go: () => openPanel("pizza") },
        { emoji: "📚", title: "이야기 열람실", sub: "우리말 · 영어로 읽는 12편", color: "from-amber-800 to-stone-700", go: () => openPanel("stories") },
        { emoji: "🗂️", title: "장르별 책 소개", sub: "고전부터 SF까지 54권", color: "from-stone-800 to-amber-900", go: () => openPanel("guide") },
        { emoji: "🍳", title: "요리 교실", sub: "영어 레시피 · 세계 요리 12가지", color: "from-red-700 to-orange-800", go: () => openPanel("cook") },
        { emoji: "🐾", title: "동물 돌보기", sub: "영어 듣고 먹이 주기", color: "from-emerald-700 to-teal-800", go: () => (hallId === "zoo" ? openPanel("plaza") : goToHall("zoo", { kind: "landmark", id: "namsan" })) },
      ],
    },
    {
      label: "코딩",
      cards: [
        {
          emoji: "💻",
          title: "코딩 강의",
          sub: "파이썬 · 알고리즘 · SQL",
          color: "from-emerald-800 to-cyan-700",
          go: () => (hallId === "coding" ? openPanel("course") : goToHall("coding", { kind: "course", start: null })),
        },
        { emoji: "🐢", title: "거북이 그림 공방", sub: "파이썬으로 그림 그리기", color: "from-green-700 to-emerald-900", go: () => openPanel("code:turtle") },
        { emoji: "📊", title: "눈으로 보는 알고리즘", sub: "정렬 · 탐색 · 길 찾기", color: "from-amber-700 to-orange-900", go: () => openPanel("code:algo") },
        { emoji: "📦", title: "파이썬 모듈 책장", sub: "오픈소스 모듈 18가지 소개", color: "from-sky-700 to-indigo-900", go: () => openPanel("code:modules") },
        { emoji: "🚆", title: "기차 명령 놀이", sub: "코드로 기차 운전", color: "from-slate-800 to-slate-800", go: () => openPanel("train") },
        { emoji: "🧪", title: "과학 실험실", sub: "화산 · 공 굴리기 · 화분", color: "from-teal-700 to-emerald-800", go: () => openPanel("lab") },
      ],
    },
    {
      label: "수학",
      cards: [
        { emoji: "🛒", title: "생활 수학", sub: "장보기 · 약속 시간 · 나눠 내기", color: "from-emerald-800 to-teal-800", go: () => openMath("math:life") },
        { emoji: "📱", title: "중등 생활 수학", sub: "요금제 · 높이 재기 · 자료 읽기", color: "from-teal-700 to-cyan-900", go: () => openMath("math:middle") },
        { emoji: "🎡", title: "고등 생활 수학", sub: "함수 · 미적분 · 확률과 통계", color: "from-violet-700 to-indigo-900", go: () => openMath("math:high") },
        { emoji: "🧮", title: "수 놀이", sub: "24 만들기 · 저울과 상자", color: "from-fuchsia-800 to-purple-800", go: () => openMath("math:number") },
        { emoji: "📐", title: "도형 놀이", sub: "거울 그림 · 쌓기나무", color: "from-cyan-700 to-sky-900", go: () => openMath("math:shape") },
        { emoji: "🎲", title: "규칙과 확률", sub: "빈칸 찾기 · 300번 실험", color: "from-amber-800 to-orange-800", go: () => openMath("math:think") },
        { emoji: "🍕", title: "피자 가게 수학", sub: "분수 · 거스름돈", color: "from-orange-700 to-amber-800", go: () => openPanel("pizza") },
      ],
    },
    {
      label: "상식",
      cards: [
        { emoji: "💡", title: "상식 퀴즈", sub: "세상 · 몸 · 자연 · 소문 확인", color: "from-yellow-800 to-amber-800", go: () => openPanel("trivia") },
        { emoji: "🎯", title: "어림 연구실", sub: "수 짐작하기 · 줄 세우기", color: "from-teal-800 to-cyan-800", go: () => openPanel("guess") },
        { emoji: "📒", title: "상식 수첩", sub: "모은 카드 96장", color: "from-violet-800 to-indigo-800", go: () => openPanel("trivianote") },
      ],
    },
    {
      label: "경제",
      cards: [
        { emoji: "🍋", title: "레모네이드 가게", sub: "값 정하고 이익 내기", color: "from-yellow-700 to-emerald-700", go: () => openPanel("stall") },
        { emoji: "⛵", title: "무역항", sub: "환율 보고 사고팔기", color: "from-sky-800 to-cyan-800", go: () => openPanel("econ:port") },
        { emoji: "🌱", title: "살림·모으기", sub: "한 달 살림 · 10년 모으기", color: "from-emerald-800 to-teal-800", go: () => openPanel("decade") },
        { emoji: "📈", title: "경제 소식실", sub: "오늘 뉴스로 낱말 배우기", color: "from-slate-800 to-slate-800", go: () => openPanel("econ:now") },
        { emoji: "🐷", title: "경제 수첩", sub: "낱말 24개 · 돈 지키기", color: "from-rose-700 to-rose-800", go: () => openPanel("econnote") },
      ],
    },
    {
      label: "AI",
      cards: [
        { emoji: "🧠", title: "AI 가르치기", sub: "그림 · 과일 알아맞히기", color: "from-sky-700 to-slate-800", go: () => openAi("ai:teach") },
        { emoji: "💬", title: "말 잇기 AI", sub: "AI가 글을 쓰는 방법", color: "from-amber-800 to-orange-800", go: () => openAi("ai:words") },
        { emoji: "🔍", title: "AI 잘 쓰기", sub: "부탁 · 확인 · 내 정보", color: "from-emerald-700 to-teal-800", go: () => openAi("ai:use") },
        { emoji: "📡", title: "AI 소식실", sub: "오늘의 AI 소식 · 낱말", color: "from-cyan-700 to-blue-900", go: () => openAi("ai:now") },
        { emoji: "🐕", title: "로봇 놀이터", sub: "강아지 훈련 · 가위바위보", color: "from-orange-800 to-rose-800", go: () => openAi("ai:play") },
      ],
    },
    {
      label: "놀기",
      cards: [
        { emoji: "🦖", title: "공룡섬 탐험", sub: "공룡 17종 · 알 부화 · 발자국", color: "from-amber-700 to-stone-800", go: () => openPanel("dinobook") },
        { emoji: "🎮", title: "미니게임", sub: "10종 게임으로 코인", color: "from-rose-700 to-pink-800", go: () => openPanel("games") },
        { emoji: "🌊", title: "잠수함 바닷속 탐험", sub: "산호 · 해초 숲 · 생물 20종", color: "from-sky-800 to-indigo-900", go: () => openPanel("submarine") },
        { emoji: "🤿", title: "산호초 스노클링", sub: "바다 생물 10종 + 영어", color: "from-teal-700 to-cyan-800", go: () => openPanel("snorkel") },
        { emoji: "🏊", title: "바다 수영", sub: "부표 관문 리듬 레이스", color: "from-sky-700 to-blue-800", go: () => openPanel("swim") },
        { emoji: "🏄", title: "바다 서핑", sub: "파도 타기 · 점프", color: "from-blue-700 to-cyan-800", go: () => openPanel("surf") },
        { emoji: "🐚", title: "바다 정화 · 고래", sub: "조개 도감 · 고래 항해", color: "from-emerald-700 to-teal-800", go: () => openPanel("cleanup") },
        { emoji: "🎣", title: "낚시터", sub: "물고기 15종 도감", color: "from-cyan-700 to-sky-800", go: () => openPanel("fishing") },
        { emoji: "⏳", title: "시간 여행", sub: "옛날 12곳 · 없던 물건 찾기", color: "from-amber-800 to-stone-700", go: () => openPanel("timetrip") },
        { emoji: "🏺", title: "유물 복원", sub: "조각 맞추기 · 나의 박물관", color: "from-orange-800 to-amber-800", go: () => openPanel("relic") },
        { emoji: "🎵", title: "광장 합주", sub: "악기 7종 · 악보 따라하기", color: "from-purple-700 to-fuchsia-800", go: () => openPanel("band") },
        { emoji: "🪀", title: "추억의 놀이", sub: "옛날 놀이 5종", color: "from-amber-700 to-yellow-800", go: () => openPanel("retro") },
        { emoji: "✈️", title: "세계 명소", sub: "114곳 · 여권 도장", color: "from-blue-700 to-indigo-800", go: () => openPanel("travel") },
      ],
    },
    {
      label: "꾸미기",
      cards: [
        { emoji: "🛍️", title: "상점 · 도감", sub: "모자 · 색 · 이모트", color: "from-pink-700 to-rose-800", go: () => openPanel("shop") },
        { emoji: "🏠", title: "내 방", sub: "가구 · 주제 꾸미기", color: "from-amber-800 to-orange-700", go: () => openPanel("myroom") },
        { emoji: "🛂", title: "내 여권", sub: "도장 · 산책 코스", color: "from-indigo-800 to-slate-700", go: () => openPanel("passport") },
      ],
    },
  ];

  return (
    <div
      role="dialog"
      aria-label="활동 둘러보기"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-ink">무엇을 해 볼까요?</h2>
            <p className="text-xs text-slate-500">그림 카드를 눌러 원하는 활동으로 바로 가요.</p>
          </div>
          <button
            onClick={onClose}
            aria-label="닫기"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5">
          {rows.map((row) => (
            <section key={row.label}>
              <h3 className="mb-2 text-sm font-extrabold text-slate-700">{row.label}</h3>
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {row.cards.map((card) => (
                  <button
                    key={card.title}
                    onClick={card.go}
                    className={`flex min-w-[9.5rem] shrink-0 flex-col justify-between rounded-2xl bg-gradient-to-br ${card.color} p-3.5 text-left text-white shadow-sm transition hover:brightness-110 active:scale-95`}
                  >
                    <span className="text-3xl leading-none">{card.emoji}</span>
                    <div className="mt-3">
                      <div className="text-sm font-extrabold">{card.title}</div>
                      <div className="mt-0.5 text-xs text-white/90">{card.sub}</div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
