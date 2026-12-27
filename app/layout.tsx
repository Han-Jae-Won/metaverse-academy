import type { Metadata, Viewport } from "next";
import { VisitStats } from "@/components/VisitStats";
import { KeyboardInset } from "@/components/ui/KeyboardInset";
import "./globals.css";

const SITE_URL = "https://metaverse-academy.vercel.app";
const TITLE = "메타버스 학원 · 3D 캠퍼스에서 영어·파이썬 배우기";
const IMAGE = { url: "/og/home.jpg", width: 1200, height: 630, alt: "메타버스 학원 3D 캠퍼스" };
const DESCRIPTION =
  "회원가입 없이 바로! 3D 캠퍼스를 걸어 다니며 영어 회화와 파이썬 코딩을 배우고 수료증을 받아요. 미니게임 10종, 세계 명소 114곳 여행, 동물원·명상관·요리관·도서관·수학관·경제관까지 무료 웹 메타버스 학원.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s · 메타버스 학원" },
  description: DESCRIPTION,
  applicationName: "메타버스 학원",
  keywords: ["메타버스", "메타버스 학원", "영어 공부", "영어 회화", "파이썬", "코딩 교육", "무료 온라인 강의", "수료증", "미니게임", "3D 캠퍼스", "어린이 코딩", "학습 게임", "메타모아", "온라인 독서실"],
  alternates: { canonical: "/" },
  ...(process.env.NEXT_PUBLIC_METAMOA_VERIFICATION
    ? { other: { "metamoa-site-verification": process.env.NEXT_PUBLIC_METAMOA_VERIFICATION } }
    : {}),
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "/",
    siteName: "메타버스 학원",
    title: TITLE,
    description: DESCRIPTION,
    images: [IMAGE],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [IMAGE.url] },
  appleWebApp: { capable: true, title: "메타버스 학원", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#38bdf8",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "메타버스 학원",
  url: SITE_URL,
  description: DESCRIPTION,
  inLanguage: "ko-KR",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
        <KeyboardInset />
        <VisitStats />
      </body>
    </html>
  );
}
