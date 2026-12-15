import type { Metadata } from "next";
import { HALLS, isHallId } from "@/lib/halls";

export async function generateMetadata({ params }: { params: Promise<{ hall: string }> }): Promise<Metadata> {
  const { hall: id } = await params;
  if (!isHallId(id)) return {};
  const hall = HALLS[id];
  const title = `${hall.emoji} ${hall.name}`;
  const description = `${hall.tagline}. 메타버스 학원 ${hall.name}에서 친구들과 함께 걸어 다니며 즐겨요. 회원가입 없이 무료.`;
  const image = { url: `/og/${id}.jpg`, width: 1200, height: 630, alt: `메타버스 학원 ${hall.name}` };
  return {
    title,
    description,
    alternates: { canonical: `/campus/${id}` },
    openGraph: { type: "website", locale: "ko_KR", siteName: "메타버스 학원", title: `${title} · 메타버스 학원`, description, url: `/campus/${id}`, images: [image] },
    twitter: { card: "summary_large_image", title: `${title} · 메타버스 학원`, description, images: [image.url] },
  };
}

export default function HallLayout({ children }: { children: React.ReactNode }) {
  return children;
}
