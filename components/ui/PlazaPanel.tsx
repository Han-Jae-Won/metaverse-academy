"use client";

import { courseList, useContent } from "@/lib/content-client";
import { extrasOf } from "@/lib/extras/list";
import { HALLS } from "@/lib/halls";
import { progressOf, useStore } from "@/lib/store";
import { goFishing } from "./FishLine";
import { Button, Modal, ProgressBar } from "./Modal";

export function PlazaPanel() {
  const hallId = useStore((s) => s.hallId);
  const hall = HALLS[hallId];
  const content = useContent((s) => s.content);
  const completed = useStore((s) => s.completedLessons);
  const certs = useStore((s) => s.certificates);
  const resetAll = useStore((s) => s.resetAll);
  const setPanel = useStore((s) => s.setPanel);

  return (
    <Modal title={`📋 ${hall.name} 안내판`}>
      <div className="space-y-5 text-slate-700">
        <section>
          <h3 className="mb-2 font-bold">{hall.emoji} {hall.name}에서는</h3>
          {hall.kind === "course" && (
            <ol className="list-inside list-decimal space-y-1">
              <li>{hall.buildings[0].emoji} {hall.buildings[0].label}에 들어가 강의를 듣고 퀴즈를 풀어요.</li>
              <li>모든 강의를 마치면 🎓 수료증 홀에서 기말 시험({Math.round(content.settings.finalPassRatio * 100)}점 이상)을 봐요.</li>
              <li>합격하면 수료증을 받아요! 이미지로 저장할 수 있어요.</li>
            </ol>
          )}
          {hall.id === "coding" && <p className="mt-2">강의동에는 파이썬 두 과정과 알고리즘, SQL 과정이 있어요. 🐢 광장 남쪽 거북이 그림 공방에서는 파이썬으로 그림을 그려 광장에 걸 수 있고, 📊 그 옆 막대에서는 정렬과 길 찾기를 눈으로 봐요. 📦 북쪽 모듈 책장에서는 많이 쓰이는 오픈소스 파이썬 모듈을 소개해요.</p>}
          {hall.kind === "zoo" && <p>울타리 앞 노란 원에 서서 버튼을 누르면 동물을 구경할 수 있어요. 영어 이름을 듣고 📖 도감에 등록하면 코인을 받아요. 16종을 모두 모으면 보너스가 있어요! 동물은 영어로 먹이를 주문해요. 잘 듣고 알맞은 먹이를 세어 담아 주세요. 서로 다른 날 세 번 돌보면 아기 동물도 만날 수 있어요. 관찰 카드에서는 이름 듣기, 그림 고르기, 따라 말하기를 해요.</p>}
          {hall.kind === "meditation" && <p>🌬️ 호흡 명상실에서 숨소리를 따라 천천히 숨 쉬기, 🎐 소리 명상실에서 자연의 소리 섞어 듣기와 말로 이끄는 명상, 📝 감사 일기 정자에서 마음 산책·감사 일기·마음 날씨. 명상한 날마다 🪷 마음 연못에 연꽃이 피고, 디딤돌을 밟으며 걷는 명상도 할 수 있어요. 하루 한 번씩 코인을 받아요.</p>}
          {hall.kind === "cooking" && <p>🍳 요리 교실에서 영어 장보기 목록을 듣고 재료를 골라 세계 요리 12가지를 만들어요. 🧊 부엌 상식 교실에서는 음식을 알맞은 곳에 넣고 안전 퀴즈를 풀어요. 만든 요리는 📒 나의 요리책에 모이고, 집에서 따라 할 수 있는 진짜 레시피가 들어 있어요.</p>}
          {hall.kind === "library" && <p>📖 이야기 열람실에서 이솝 우화, 우리 옛이야기, 세계 명작 12편을 우리말과 영어로 읽어요. 마음에 드는 문장에는 밑줄을 그어 보세요. 🔖 사서 교실에서는 책을 알맞은 책장에 꽂고, 번호 순서와 자료 찾는 법을 익혀요. 📚 마당의 책 소개 책장에는 우리 고전과 세계 고전부터 추리, 과학까지 장르별 책 54권의 소개가 있어요. 🦉 나의 서재에는 읽은 이야기와 밑줄, 진짜로 읽은 책의 기록이 모여요.</p>}
          {hall.kind === "economy" && <p>🍋 레모네이드 가게에서 날씨와 소식을 보고 값과 만들 양을 정하며 5일 동안 장사해요. 🌱 살림·모으기 연습실에서는 월급으로 한 달을 살아 보고, 예금과 투자에 나누어 담으며 10년을 모아 봐요. 🐷 나의 경제 수첩에는 경제 낱말 24개, 사기를 피하는 연습, 나의 저금 목표가 있어요. ⛵ 광장 남쪽 무역항에서는 두 섬과 물건을 사고팔고, 📈 전광판 앞에서는 오늘의 경제 소식을 읽어요. 놀이에서 별을 모으면 광장의 🍋 레몬 수레를 내 가게로 꾸밀 수 있어요.</p>}
          {hall.kind === "trivia" && <p>❓ 상식 퀴즈방에서 세계, 우리 몸, 자연, 우리말, 예술, 안전 문제를 풀고, 다들 믿는 소문이 진짜인지 확인해요. ⚖️ 어림 연구실에서는 수를 짐작하고 순서대로 줄을 세워요. 💡 한 번에 맞힌 문제는 카드가 되어 상식 수첩에 모여요. 모두 96장이에요.</p>}
          {hall.kind === "feed" && <p>건물마다 인터넷에서 바로 가져온 최신 정보가 있어요. 정보는 10분마다 새로 고쳐지고, 가운데 건물 지붕의 전광판에도 나와요. 정보관의 생활 퀴즈, 트렌드관의 검색어 맞히기, 뉴스관의 뉴스 탐정은 하루 한 번 코인을 줘요.</p>}
          {hall.kind === "tour" && <p>🌍 나라 안내소에서 51곳의 인사말, 음식, 지금 날씨와 시각을 보고 문제를 맞히면 나라 스티커를 받아요. 🧳 여행 가방 싸기에서는 그곳 날씨에 맞는 짐을 영어로 골라요. 🗺️ 여행 계획소에서 가고 싶은 명소 3~5곳을 골라 차례대로 떠나 보세요.</p>}
          {hall.kind === "history" && <p>⏳ 시간 여행에서 신석기 마을부터 1919년 서울, 이집트와 로마까지 열두 곳으로 떠나 그때 없던 물건을 찾아요. 🏺 유물 복원실에서는 조각난 유물 9점을 맞춰 나의 박물관에 전시해요. 📜 연표 놀이에서는 사건 카드를 일어난 차례대로 끼워 넣어요. 건물 옆에는 고인돌과 측우기도 있어요.</p>}
          {hall.kind === "ai" && <p>🧠 AI 가르치기 교실에서 그림과 과일을 가르쳐 보고, 💬 말 잇기 AI 연구실에서 AI가 글을 쓰는 방법을 알아보고, 🔍 AI 사용 연습실에서 부탁하기와 답 확인하기를 연습해요. 📡 전광판의 AI 소식실에서 오늘 올라온 소식을 읽고, 🐕 로봇 놀이터에서 로봇 강아지를 훈련시켜요. 활동 11가지를 처음 마칠 때마다 코인을 받고, 모두 마치면 보너스가 있어요. 마칠 때마다 🤖 내 로봇을 꾸밀 부품도 열려요.</p>}
          {hall.kind === "math" && <p>🛒 생활 수학 장터에서 할인과 약속 시간, 나눠 내기처럼 바로 써먹는 수학을 해요. 창 위쪽에서 중등(요금제, 높이 재기, 자료 읽기)과 고등(함수, 미적분, 확률과 통계)도 고를 수 있어요. 🧮 수 놀이 교실에서 카드로 수를 만들고 저울로 모르는 수를 찾아요. 📐 도형 놀이 교실에서는 거울에 비친 그림을 그리고 쌓기나무를 세요. 🎲 규칙과 확률 연구실에서는 숨은 규칙을 찾고 주사위를 300번 굴려 봐요. 놀이마다 새싹, 솜씨, 달인 세 단계가 있고 한 판은 다섯 문제예요. 분수와 거스름돈은 광장 동북쪽 🍕 피자 가게에서 배워요.</p>}
        </section>
        <section>
          <h3 className="mb-2 font-bold">🪁 체험 마당</h3>
          <p className="mb-3">광장 서쪽 체험 마당에는 이 관에서 직접 해 보는 활동이 있어요: {extrasOf(hallId).map((e) => `${e.emoji} ${e.name}`).join(", ")}. 별을 모으면 코인을 받아요.</p>
          <Button onClick={() => setPanel("fun")}>체험 마당 열기</Button>
        </section>
        <section>
          <h3 className="mb-2 font-bold">📖 마을 이야기: 꺼진 등대</h3>
          <p className="mb-3">머리 위에 노란 느낌표가 뜬 주민을 찾아가 보세요. 영어와 파이썬으로 부탁을 들어주면 이야기가 이어지고, 마지막에는 등대가 다시 켜져요. 지도에도 느낌표로 보여요.</p>
          <Button onClick={() => setPanel("story")}>이야기 책 열기</Button>
        </section>
        <section>
          <h3 className="mb-2 font-bold">👾 복습 몬스터</h3>
          <p>퀴즈에서 틀린 문제는 며칠 뒤 캠퍼스에 몬스터로 나타나요. 지도의 보라색 점을 찾아가 문제를 맞히면 코인을 받아요. 세 번 이기면 완전 정복!</p>
        </section>
        <section>
          <h3 className="mb-2 font-bold">쉬는 시간엔</h3>
          <p className="mb-2">🎣 광장 동남쪽 연못에서 낚시를 해 보세요. 처음이면 하나씩 따라 하며 배워요.</p>
          <ol className="mb-3 grid list-inside list-decimal gap-1 rounded-2xl bg-slate-50 p-4 text-sm">
            <li>버튼을 눌러 낚싯줄을 던져요.</li>
            <li>누르지 말고 기다려요.</li>
            <li>빨간 느낌표가 뜨면 바로 눌러요.</li>
            <li>꾹 누르면 오른쪽, 떼면 왼쪽! 초록 칸으로 물고기를 따라가면 잡혀요.</li>
          </ol>
          <Button className="mb-4" onClick={goFishing}>낚시하러 가기</Button>
          <p className="mb-2">🪀 광장 남서쪽 추억의 놀이마당에서는 비석치기, 제기차기, 딱지치기, 공기놀이, 무궁화 꽃이 피었습니다를 할 수 있어요. 별 3개에 도전해 보세요.</p>
          <p className="mb-2">📖 광장 북서쪽 그림책 나무에서는 영어 그림책을 읽어 줘요. 이야기를 듣고 맞는 그림을 고른 다음, 문장을 따라 말해 보세요.</p>
          <p className="mb-2">🍕 광장 동북쪽 피자 가게에서는 사장님이 되어 보세요. 주문대로 피자를 자르고 거스름돈을 내주다 보면 분수와 계산이 쉬워져요.</p>
          <p className="mb-2">🎪 광장 동쪽 축제 마당에서는 봄 벚꽃 축제, 가을 할로윈 축제, 겨울 눈꽃 축제가 열려요. 축제 때는 마을에 숨은 조각을 찾아 계절 낱말을 모으고, 그때만 나오는 꾸미기를 받아 보세요.</p>
          <p className="mb-2">🧪 기차역 옆 과학 실험실에서는 화산을 폭발시키고, 빗면에서 공을 굴리고, 화분에 씨앗을 심어요. 식물은 하루에 한 번 물을 줘야 자라니 날마다 들러 주세요.</p>
          <p className="mb-2">⛳ 광장에서 남쪽으로 쭉 걸어 다리를 건너면 놀이섬이에요. 파크 골프 9홀을 치고, ⚽ 공을 차 골을 넣고, 🤸 트램펄린에서 뛰고, 날마다 바뀌는 🌿 미로를 빠져나와 보세요.</p>
          <p className="mb-2">⛵ 북쪽 바닷가 나무 부두 끝에서 배를 타고 바다로 나가 보세요. 떠다니는 🍾 유리병을 건지면 영어 편지와 코인을 받고, 다른 섬에 닿으면 내릴 수 있어요. 부두 옆에서는 🏄 서핑으로 파도를 타요.</p>
          <p className="mb-2">🎵 분수 바로 뒤 합주 무대에서 악기를 골라 연주해 보세요. 무대에 있는 친구의 소리도 함께 들려요. 불이 켜지는 건반을 따라 누르면 노래 한 곡이 완성돼요.</p>
          <p className="mb-2">🎆 저녁 5시부터 새벽 6시까지는 매시 10분, 25분, 40분, 55분에 불꽃놀이가 열려요. 동작 메뉴의 불꽃놀이 버튼을 누르면 언제든 직접 쏘아 올릴 수 있어요.</p>
          <p>🛍️ 상점에서 모자와 색을 사서 꾸며 보세요. 마을 서쪽 🚆 기차역에서 아시아와 유럽으로, 동쪽 ✈️ 공항에서 더 먼 대륙으로 떠나 세계 명소를 구경하고 여권 도장도 모아 보세요. 어디부터 갈지 고민되면 역이나 공항에서 산책 코스를 골라요. 파이썬 첫걸음을 마치면 기차역에서 기차 명령 놀이도 열려요. 북쪽으로 걸어가면 풍차 꽃밭과 놀이동산, 바닷가가 나와요. 다른 관은 캠퍼스 왼쪽 아래 🚪 문으로 갈 수 있어요.</p>
        </section>
        <section className="rounded-2xl bg-slate-50 p-4">
          <h3 className="mb-2 font-bold">조작법</h3>
          <ul className="hidden gap-1 text-sm pointer-coarse:grid">
            <li>🕹️ 왼쪽 아래를 누른 채 밀기: 걷기, 끝까지 더 밀면 달리기</li>
            <li>👆 바닥이나 지도 누르기: 그곳으로 이동</li>
            <li>🚪 건물 문까지 걸어가기: 바로 들어가기</li>
            <li>🙂 오른쪽 아래 버튼: 동작과 친구 초대</li>
            <li>↩️ 뒤로 가기나 제목을 아래로 끌기: 창 닫기</li>
          </ul>
          <ul className="grid gap-1 text-sm sm:grid-cols-2 pointer-coarse:hidden">
            <li>⌨️ WASD / 방향키: 이동</li>
            <li>⇧ Shift: 달리기</li>
            <li>🖱️ 바닥 클릭·터치: 그곳으로 이동</li>
            <li>🚪 건물 문까지 걸어가면 바로 들어가요</li>
            <li>⭕ 빛나는 원에 서면 버튼이 나와요. 누르거나 E 키로 들어가기</li>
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
            className="text-sm text-slate-500 underline hover:text-rose-500 pointer-coarse:min-h-11"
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
