import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "저장하는 정보",
  description: "메타버스 학원이 저장하는 정보와 저장하지 않는 정보",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="min-h-dvh bg-[#eef2f0] p-4">
      <article className="mx-auto max-w-2xl space-y-6 rounded-3xl bg-white p-6 leading-relaxed text-slate-700 sm:p-8">
        <h1 className="text-2xl font-bold text-ink">학습 기록에 저장하는 정보</h1>
        <p>어린이도 함께 쓰는 곳이라, 학습 기록을 저장할 때 누구인지 알 수 있는 정보를 묻지 않아요.</p>
        <section>
          <h2 className="font-bold text-ink">묻지 않는 것</h2>
          <p>실명, 이메일, 전화번호, 생년월일, 학교, 사진</p>
        </section>
        <section>
          <h2 className="font-bold text-ink">학습 코드를 받으면 서버에 저장하는 것</h2>
          <ul className="list-inside list-disc">
            <li>별명과 캐릭터 꾸미기 (별명에는 진짜 이름을 쓰지 마세요)</li>
            <li>강의 진도, 시험 점수, 수료증, 게임 최고 점수</li>
            <li>코인, 아이템, 여권 도장과 받은 날짜, 출석과 미션 기록, 학습한 날짜, 명상과 집중 시간</li>
            <li>산책 코스를 마친 날, 생활 퀴즈를 푼 날, 동물 관찰 카드와 기차 명령 과제, AI관 활동 가운데 끝낸 것과 꾸민 로봇의 모습, 동물에게 먹이를 준 횟수와 마지막 날짜, 마음 산책을 한 날짜</li>
            <li>요리관에서 만든 요리와 별, 수학관에서 받은 별과 최고 점수, 관광 정보관의 나라 스티커와 여행 계획, 역사관에서 다녀온 시간 여행과 복원한 유물, 뉴스 탐정 기록과 스크랩한 기사</li>
            <li>도서관에서 읽은 이야기와 밑줄 친 문장, 읽고 싶다고 담은 책, 나의 서재에 직접 적은 책 제목과 한 줄 느낌</li>
            <li>코딩관에서 그린 거북이 그림 과제와 알고리즘 문제 가운데 끝낸 것, 저장한 내 작품의 이름과 코드</li>
            <li>경제관의 최고 점수와 모은 낱말, 꾸민 가게 모습, 직접 적은 저금 목표(이름, 값, 모은 돈)</li>
            <li>상식관에서 모은 상식 카드, 다시 볼 문제, 최고 점수</li>
            <li>초대 링크로 왔다면 초대한 친구의 별명</li>
          </ul>
          <p className="mt-2">학습 코드는 원래 글자를 알아볼 수 없게 바꿔서 저장해요. 그래서 잃어버린 코드를 저희가 찾아 드릴 수는 없어요.</p>
        </section>
        <section>
          <h2 className="font-bold text-ink">이 기기에만 남는 것</h2>
          <p>그림책을 따라 말할 때 녹음한 목소리는 그 자리에서 다시 들어 보는 데만 써요. 서버로 보내지 않고 저장하지도 않아서, 다음 문장으로 가거나 창을 닫으면 사라져요.</p>
          <p className="mt-2">감사 일기(마음 산책에서 적은 한 줄도 포함)와 마음 날씨, 엽서첩의 사진은 서버로 보내지 않아요. 어느 명소의 엽서를 만들었는지만 학습 기록에 남아요. 학습 코드를 받지 않으면 위의 학습 기록도 이 기기에만 남아요.</p>
        </section>
        <section>
          <h2 className="font-bold text-ink">다른 사람에게 보이는 것</h2>
          <p>순위표에는 참여를 누른 사람의 별명과 이번 주 경험치만 보여요. 언제든 뺄 수 있어요. 수료증 발급번호를 아는 사람은 과정, 점수, 날짜와 일부를 가린 별명을 볼 수 있어요.</p>
        </section>
        <section>
          <h2 className="font-bold text-ink">방명록과 채팅</h2>
          <p>방명록에 쓴 글과 별명은 서버에 저장되고 모두에게 보여요. 채팅은 저장하지 않아요. 누가 채팅을 신고하면 그 말과 바로 앞에 한 말, 말한 사람의 별명을 관리자가 볼 수 있게 저장하고 90일이 지나면 지워요. 누가 신고했는지는 남기지 않아요.</p>
          <p className="mt-2">도배를 막으려고 글쓰기, 좋아요, 신고 횟수를 아래 로그인과 같은 방법으로 잠깐 세요.</p>
        </section>
        <section>
          <h2 className="font-bold text-ink">방문 통계</h2>
          <p>어떤 관이 인기 있는지 알아보려고 방문한 페이지, 연 건물, 나간 곳, 처음 온 사람이 첫 강의를 어느 단계까지 했는지를 Vercel 방문 통계로 세요. 별명과 학습 기록은 통계로 보내지 않아요.</p>
        </section>
        <section>
          <h2 className="font-bold text-ink">로그인을 지키기 위한 정보</h2>
          <p>로그인을 유지하려고 쿠키 1개를 써요. 코드를 마구 넣어 보는 것을 막으려고 접속 주소를 알아볼 수 없게 바꾼 값과 시도 횟수를 잠깐 저장해요.</p>
        </section>
        <section>
          <h2 className="font-bold text-ink">지우는 방법</h2>
          <p>캠퍼스의 ‘학습 기록 저장’ 창에서 ‘저장된 기록 모두 지우기’를 누르면 서버의 기록을 바로 지워요.</p>
        </section>
        <Link href="/" className="inline-block rounded-full bg-accent px-5 py-2.5 font-bold text-white hover:brightness-110">
          학원으로 가기
        </Link>
      </article>
    </main>
  );
}
