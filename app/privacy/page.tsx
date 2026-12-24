import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "저장하는 정보",
  description: "메타버스 학원이 저장하는 정보와 저장하지 않는 정보",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="min-h-dvh bg-gradient-to-b from-sky-200 to-emerald-100 p-4">
      <article className="mx-auto max-w-2xl space-y-6 rounded-3xl bg-white p-6 leading-relaxed text-slate-700 shadow-xl sm:p-8">
        <h1 className="text-2xl font-extrabold text-slate-800">학습 기록에 저장하는 정보</h1>
        <p>어린이도 함께 쓰는 곳이라, 학습 기록을 저장할 때 누구인지 알 수 있는 정보를 묻지 않아요.</p>
        <section>
          <h2 className="font-bold text-slate-800">묻지 않는 것</h2>
          <p>실명, 이메일, 전화번호, 생년월일, 학교, 사진</p>
        </section>
        <section>
          <h2 className="font-bold text-slate-800">학습 코드를 받으면 서버에 저장하는 것</h2>
          <ul className="list-inside list-disc">
            <li>별명과 캐릭터 꾸미기 (별명에는 진짜 이름을 쓰지 마세요)</li>
            <li>강의 진도, 시험 점수, 수료증, 게임 최고 점수</li>
            <li>코인, 아이템, 여권 도장, 출석과 미션 기록, 명상과 집중 시간</li>
            <li>초대 링크로 왔다면 초대한 친구의 별명</li>
          </ul>
          <p className="mt-2">학습 코드는 원래 글자를 알아볼 수 없게 바꿔서 저장해요. 그래서 잃어버린 코드를 저희가 찾아 드릴 수는 없어요.</p>
        </section>
        <section>
          <h2 className="font-bold text-slate-800">이 기기에만 남는 것</h2>
          <p>감사 일기는 서버로 보내지 않아요. 학습 코드를 받지 않으면 위의 학습 기록도 이 기기에만 남아요.</p>
        </section>
        <section>
          <h2 className="font-bold text-slate-800">방문 통계</h2>
          <p>어떤 관이 인기 있는지 알아보려고 방문한 페이지, 연 건물, 나간 곳을 Vercel 방문 통계로 세요. 별명과 학습 기록은 통계로 보내지 않아요.</p>
        </section>
        <section>
          <h2 className="font-bold text-slate-800">로그인을 지키기 위한 정보</h2>
          <p>로그인을 유지하려고 쿠키 1개를 써요. 코드를 마구 넣어 보는 것을 막으려고 접속 주소를 알아볼 수 없게 바꾼 값과 시도 횟수를 잠깐 저장해요.</p>
        </section>
        <section>
          <h2 className="font-bold text-slate-800">지우는 방법</h2>
          <p>캠퍼스의 ‘☁️ 학습 기록 저장’ 창에서 ‘저장된 기록 모두 지우기’를 누르면 서버의 기록을 바로 지워요.</p>
        </section>
        <Link href="/" className="inline-block rounded-full bg-sky-500 px-5 py-2.5 font-bold text-white hover:bg-sky-600">
          학원으로 가기
        </Link>
      </article>
    </main>
  );
}
