"use client";

import { useEffect, useMemo } from "react";
import { BoxGeometry, CanvasTexture, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from "three";
import { isHeavy } from "@/lib/calmNews";
import { fetchFeed } from "@/lib/feed-client";
import type { Hall } from "@/lib/halls";
import { useStore } from "@/lib/store";
import { LOTS, NEWS_ENTRY, NEWS_POS, hasScreen } from "./layout";
import { SpotRing } from "./Plaza";

/** How long one line of news stays up. */
const TURN_MS = 7000;
const W = 1024;
const H = 288;
const SIZE: [number, number] = [8, 2.25];

type Slide = { head: string; big: string; small?: string };

/** What the board of each hall shows, from the same feeds as its windows. */
async function slidesFor(hall: Hall): Promise<Slide[]> {
  if (hall.id === "info") {
    const [w, m] = await Promise.all([fetchFeed("weather"), fetchFeed("money")]);
    return [
      ...w.items.slice(0, 12).map((i) => ({ head: "지금 세계 날씨", big: `${i.weather?.city} ${i.badge}`, small: i.forecast?.word })),
      ...m.items.slice(0, 3).map((i) => ({ head: "오늘 환율", big: i.sub ?? "" })),
    ];
  }
  if (hall.id === "economy") {
    // either one alone still fills the board
    const [m, n] = await Promise.all(["money", "news-money"].map((id) => fetchFeed(id).then((f) => f.items, () => [])));
    return [
      ...m.slice(0, 3).map((i) => ({ head: "오늘 환율", big: i.sub ?? "" })),
      ...n
        .filter((i) => !isHeavy(i.title, i.sub))
        .slice(0, 8)
        .map((i) => ({ head: "오늘의 경제 소식", big: i.title, small: i.sub })),
    ];
  }
  const top = hall.id === "trend";
  const ai = hall.id === "ai";
  const f = await fetchFeed(top ? "trend-kr" : ai ? "news-ai-life" : "news-science");
  return f.items
    .filter((i) => !isHeavy(i.title, i.sub))
    .slice(0, 8)
    .map((i) => ({ head: top ? "지금 인기 검색어" : ai ? "요즘 AI 소식" : "과학 뉴스", big: i.title, small: top ? i.meta : i.sub }));
}

function draw(g: CanvasRenderingContext2D, s: Slide, accent: string) {
  const font = (size: number, weight: number) => `${weight} ${size}px "Pretendard Variable", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;
  g.fillStyle = "#101a22";
  g.fillRect(0, 0, W, H);
  g.fillStyle = accent;
  g.fillRect(0, 0, 14, H);
  g.textBaseline = "alphabetic";
  g.fillStyle = "#9fd6d2";
  g.font = font(34, 700);
  g.fillText(s.head, 48, 58);
  if (s.small) {
    g.fillStyle = "#c3ced6";
    g.textAlign = "right";
    g.font = font(30, 600);
    g.fillText(s.small.slice(0, 18), W - 40, 58);
    g.textAlign = "left";
  }
  // one big line, or two smaller ones
  g.fillStyle = "#ffffff";
  const room = W - 88;
  for (const size of [104, 84, 66]) {
    g.font = font(size, 800);
    if (g.measureText(s.big).width <= room) return g.fillText(s.big, 48, 128 + size * 0.75);
  }
  g.font = font(60, 800);
  const lines = [""];
  for (const ch of s.big) {
    if (g.measureText(lines[lines.length - 1] + ch).width > room) {
      if (lines.length === 2) {
        lines[1] = `${lines[1].slice(0, -1)}…`;
        break;
      }
      // break at the last space, so a word stays whole
      const line = lines[0];
      const cut = line.lastIndexOf(" ");
      lines[0] = cut > 6 ? line.slice(0, cut) : line;
      lines.push(cut > 6 ? line.slice(cut + 1) : "");
    }
    lines[lines.length - 1] += ch;
  }
  lines.forEach((l, i) => g.fillText(l.trim(), 48, 152 + i * 80));
}

const frame = new BoxGeometry(SIZE[0] + 0.3, SIZE[1] + 0.3, 0.24);
const leg = new BoxGeometry(0.16, 0.7, 0.16);
const face = new PlaneGeometry(...SIZE);
const metal = new MeshStandardMaterial({ color: "#2a333b", roughness: 0.5, metalness: 0.4 });

/** Height of the board's middle, and of the name plate above it. */
const BOARD_Y = 7.15;
export const BOARD_LABEL_Y = 9.1;

/** The lit board with live weather, searches or headlines: on the roof of the north building, or on posts beside the round yard of the AI and economy halls. */
export function LiveBoard({ hall }: { hall: Hall }) {
  const [screen, g] = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const map = new CanvasTexture(cv);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    return [new MeshBasicMaterial({ map, toneMapped: false }), cv.getContext("2d")!] as const;
  }, []);
  useEffect(() => {
    let alive = true;
    let slides: Slide[] = [];
    let n = 0;
    const show = (s: Slide) => {
      draw(g, s, hall.accent);
      screen.map!.needsUpdate = true;
    };
    const turn = () => slides.length && show(slides[n++ % slides.length]);
    show({ head: hall.name, big: hall.tagline });
    slidesFor(hall)
      .then((s) => {
        if (!alive) return;
        slides = s;
        turn();
      })
      .catch(() => {}); // the hall's name stays up
    const timer = setInterval(turn, TURN_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [hall, g, screen]);
  useEffect(
    () => () => {
      screen.map?.dispose();
      screen.dispose();
    },
    [screen],
  );
  const near = useStore((s) => s.nearby === "ai:now" || s.nearby === "econ:now");
  if (hasScreen(hall))
    return (
      <>
        <group position={[NEWS_POS[0], 2.35, NEWS_POS[1]]} scale={0.6}>
          <mesh geometry={frame} material={metal} castShadow />
          <mesh geometry={face} material={screen} position={[0, 0, 0.13]} />
          {[-3, 3].map((x) => (
            <mesh key={x} geometry={leg} material={metal} position={[x, -2.55, 0]} scale={[1.4, 4, 1.4]} castShadow />
          ))}
        </group>
        <SpotRing at={NEWS_ENTRY} near={near} />
      </>
    );
  const { pos, size } = LOTS.north;
  return (
    <group position={[pos[0], BOARD_Y, pos[1] + size[2] / 2 - 0.3]}>
      <mesh geometry={frame} material={metal} castShadow />
      <mesh geometry={face} material={screen} position={[0, 0, 0.13]} />
      {[-3, 3].map((x) => (
        <mesh key={x} geometry={leg} material={metal} position={[x, -1.55, 0]} />
      ))}
    </group>
  );
}
