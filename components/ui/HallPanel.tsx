"use client";

import { useEffect, useRef, useState } from "react";
import type { CourseId, QuizQuestion } from "@/lib/courses";
import { courseList, useContent } from "@/lib/content-client";
import { HALLS, hallCourseIds } from "@/lib/halls";
import { progressOf, useStore, type Certificate } from "@/lib/store";
import { shuffle } from "@/lib/games";
import { LearnCardView } from "./LearnCardView";
import { Button, Modal, ProgressBar } from "./Modal";
import { Quiz } from "./Quiz";
import { inviteUrl, shareLink } from "@/lib/share";
import { useAccount } from "@/lib/account/client";

export function HallPanel() {
  const hallId = useStore((s) => s.hallId);
  const content = useContent((s) => s.content);
  const COURSES = content.courses;
  const { finalPassRatio: PASS_FINAL_RATIO, finalQuestionCount } = content.settings;
  const passPct = Math.round(PASS_FINAL_RATIO * 100);
  const completed = useStore((s) => s.completedLessons);
  const finals = useStore((s) => s.finalScores);
  const certs = useStore((s) => s.certificates);
  const recordFinal = useStore((s) => s.recordFinal);
  const [exam, setExam] = useState<{ id: CourseId; questions: QuizQuestion[] } | null>(null);
  const [result, setResult] = useState<{ courseId: CourseId; ratio: number } | null>(null);
  const [viewCert, setViewCert] = useState<Certificate | null>(null);
  const [card, setCard] = useState(false);

  if (card)
    return (
      <Modal title="배운 것 카드">
        <LearnCardView onBack={() => setCard(false)} />
      </Modal>
    );

  if (exam) {
    const { id, questions } = exam;
    return (
      <Modal title={`📝 ${COURSES[id].title} 기말 시험`}>
        <Quiz
          key={id}
          title={`기말 시험 (${passPct}점 이상 합격)`}
          questions={questions}
          onFinish={(c) => {
            const ratio = c / questions.length;
            recordFinal(id, ratio);
            setResult({ courseId: id, ratio });
            setExam(null);
          }}
        />
      </Modal>
    );
  }

  if (viewCert) {
    return (
      <Modal title="🎓 수료증" wide>
        <CertificateView cert={viewCert} />
        <div className="mt-4 flex justify-start">
          <Button variant="ghost" onClick={() => setViewCert(null)}>
            ← 돌아가기
          </Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title="🎓 수료증 홀">
      {result && (
        <div
          className={`mb-4 rounded-2xl p-4 text-center ${
            result.ratio >= PASS_FINAL_RATIO ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"
          }`}
        >
          <div className="text-3xl">{result.ratio >= PASS_FINAL_RATIO ? "🎉🎓🎉" : "📚"}</div>
          <div className="mt-1 text-lg font-bold">
            {COURSES[result.courseId].title} 기말 시험 {Math.round(result.ratio * 100)}점
          </div>
          <div>{result.ratio >= PASS_FINAL_RATIO ? "합격! 수료증이 발급되었어요." : `${passPct}점 이상이면 합격이에요. 다시 도전해 보세요!`}</div>
        </div>
      )}
      <p className="mb-4 text-slate-600">
        강의를 모두 마친 과정은 여기서 기말 시험을 볼 수 있어요. {passPct}점 이상 받으면 수료증을 받아요.
      </p>
      <div className="grid gap-3">
        {courseList(content).filter((c) => hallCourseIds(HALLS[hallId]).includes(c.id)).map((c) => {
          const p = progressOf(c.id, completed);
          const best = finals[c.id];
          const cert = certs[c.id];
          return (
            <div key={c.id} className="rounded-2xl border-2 border-slate-100 p-4">
              <div className="text-lg font-bold text-slate-800">
                {c.emoji} {c.title}
              </div>
              <div className="mt-3 space-y-1 text-sm text-slate-600">
                <div className="flex justify-between">
                  <span>진도율</span>
                  <span>{Math.round(p * 100)}%</span>
                </div>
                <ProgressBar value={p} color={p === 1 ? "bg-emerald-500" : "bg-sky-500"} />
                <div className="flex justify-between pt-1">
                  <span>기말 시험 최고점</span>
                  <span>{best !== undefined ? `${Math.round(best * 100)}점` : "-"}</span>
                </div>
              </div>
              <div className="mt-4">
                {cert ? (
                  <Button variant="success" className="w-full" onClick={() => setViewCert(cert)}>
                    🎓 수료증 보기
                  </Button>
                ) : (
                  <Button className="w-full" disabled={p < 1} onClick={() => setExam({ id: c.id, questions: shuffle(c.finalExam).slice(0, finalQuestionCount > 0 ? finalQuestionCount : undefined) })}>
                    {p < 1 ? "강의를 먼저 마쳐요" : "기말 시험 보기"}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <Button variant="ghost" className="mt-4 w-full" onClick={() => setCard(true)}>
        배운 것 카드 만들기
      </Button>
    </Modal>
  );
}

function CertificateView({ cert }: { cert: Certificate }) {
  const name = useStore((s) => s.name);
  const hallId = useStore((s) => s.hallId);
  const ref = useRef<HTMLCanvasElement>(null);
  const course = useContent((s) => s.content.courses[cert.courseId]);
  const canVerify = useAccount((s) => s.enabled && !!s.accountId);
  const enabled = useAccount((s) => s.enabled);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const W = 1600,
      H = 1130;
    cv.width = W;
    cv.height = H;
    const g = cv.getContext("2d")!;
    g.fillStyle = "#fffdf5";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = "#b45309";
    g.lineWidth = 18;
    g.strokeRect(40, 40, W - 80, H - 80);
    g.strokeStyle = "#f59e0b";
    g.lineWidth = 4;
    g.strokeRect(80, 80, W - 160, H - 160);
    g.textAlign = "center";
    const font = (w: number, s: number) => `${w} ${s}px "Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif`;
    g.fillStyle = "#78350f";
    g.font = font(800, 92);
    g.fillText("수 료 증", W / 2, 250);
    g.font = font(500, 30);
    g.fillStyle = "#92400e";
    g.fillText("CERTIFICATE OF COMPLETION", W / 2, 310);
    g.fillStyle = "#1e293b";
    g.font = font(800, 76);
    g.fillText(name || "학생", W / 2, 470);
    g.fillStyle = "#d97706";
    g.fillRect(W / 2 - 260, 495, 520, 4);
    g.fillStyle = "#334155";
    g.font = font(500, 38);
    g.fillText(`위 사람은 메타버스 학원 「${course.title}」 과정의`, W / 2, 600);
    g.fillText(`모든 강의를 이수하고 기말 시험에서 ${cert.score}점을 받아`, W / 2, 660);
    g.fillText("이 증서를 수여합니다.", W / 2, 720);
    const d = new Date(cert.issuedAt);
    g.font = font(600, 34);
    g.fillText(`${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`, W / 2, 840);
    g.font = font(800, 40);
    g.fillStyle = "#78350f";
    g.fillText("메타버스 학원장", W / 2, 920);
    // seal
    g.beginPath();
    g.arc(W / 2 + 230, 905, 58, 0, Math.PI * 2);
    g.strokeStyle = "#dc2626";
    g.lineWidth = 6;
    g.stroke();
    g.fillStyle = "#dc2626";
    g.font = font(800, 30);
    g.fillText("학원", W / 2 + 230, 900);
    g.fillText("인증", W / 2 + 230, 935);
    g.fillStyle = "#94a3b8";
    g.font = font(500, 22);
    g.textAlign = "left";
    g.fillText(`발급번호 ${cert.serial}`, 120, H - 110);
    if (canVerify) g.fillText(`진위 확인 ${window.location.host}/verify`, 120, H - 140);
    g.textAlign = "right";
    g.font = font(500, 60);
    g.fillText(course.emoji, W - 120, H - 100);
  }, [cert, name, course, canVerify]);

  const download = () => {
    const a = document.createElement("a");
    a.href = ref.current!.toDataURL("image/png");
    a.download = `수료증_${course.title}_${name || "학생"}.png`;
    a.click();
  };

  const share = () => {
    ref.current!.toBlob((blob) => {
      const file = blob ? new File([blob], `수료증_${course.title}.png`, { type: "image/png" }) : undefined;
      shareLink({
        title: `${course.title} 수료증`,
        text: `🎓 메타버스 학원에서 '${course.title}' 과정을 수료했어요! 너도 3D 캠퍼스에서 같이 배워 볼래?`,
        url: inviteUrl(hallId),
        file,
      });
    }, "image/png");
  };

  return (
    <div className="space-y-3">
      <canvas ref={ref} className="w-full rounded-xl shadow-lg" />
      {canVerify ? (
        <p className="text-sm text-slate-600">
          받은 사람은{" "}
          <a href={`/verify?s=${encodeURIComponent(cert.serial)}`} target="_blank" className="font-semibold text-accent underline">
            확인 페이지
          </a>
          에서 발급번호로 진짜 수료증인지 볼 수 있어요.
        </p>
      ) : (
        enabled && <p className="text-sm text-slate-600">학습 기록을 저장하면 다른 사람이 이 수료증이 진짜인지 확인할 수 있어요.</p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button onClick={share}>📣 자랑하기</Button>
        <Button variant="success" onClick={download}>
          ⬇ 이미지로 저장
        </Button>
      </div>
    </div>
  );
}
