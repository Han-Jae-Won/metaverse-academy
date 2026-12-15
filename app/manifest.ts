import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "메타버스 학원",
    short_name: "메타버스학원",
    description: "3D 캠퍼스에서 영어·파이썬을 배우고 미니게임으로 쉬어 가는 웹 메타버스 학원",
    start_url: "/",
    display: "standalone",
    background_color: "#e0f2fe",
    theme_color: "#38bdf8",
    lang: "ko",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
