"use client";

import { fitText, font, loadFont } from "./cardArt";

export type LearnCard = {
  name: string;
  date: string;
  lessonsDone: number;
  lessonsAll: number;
  /** Only courses with a finished lesson. */
  courses: { title: string; all: number; certified: boolean; lessons: string[] }[];
  stamps: { name: string; emoji: string; ink: string }[];
  stampsAll: number;
};

const W = 1200;
const PAD = 70;
const ROW = 54;
const HEAD = 330;
const FOOT = 100;

/** Everything learned so far on one sheet. The sheet grows longer with it. */
export async function drawLearnCard(cv: HTMLCanvasElement, c: LearnCard) {
  await loadFont(`배운 것 카드 메타버스 학원 끝낸 강의 명소 도장 수료 ${c.name}${c.date}${c.courses.map((x) => x.title + x.lessons.join("")).join("")}${c.stamps.map((s) => s.name).join("")}`);
  // few stamps are drawn large, a full passport still fits the width
  const cols = c.stamps.length <= 18 ? 6 : c.stamps.length <= 48 ? 8 : 10;
  const cell = (W - PAD * 2) / cols;
  const lessonsH = c.courses.reduce((h, x) => h + 84 + Math.ceil(x.lessons.length / 2) * ROW + 24, 0);
  const stampsH = c.stamps.length ? 100 + Math.ceil(c.stamps.length / cols) * cell : 0;
  const H = HEAD + (lessonsH ? 80 + lessonsH : 0) + stampsH + FOOT;
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#fffdf5";
  g.fillRect(0, 0, W, H);

  g.fillStyle = "#1f6f5c";
  g.fillRect(0, 0, W, HEAD - 50);
  g.textAlign = "left";
  g.fillStyle = "#ffffff";
  fitText(g, `${c.name}의 배운 것 카드`, PAD, 118, W - PAD * 2, 800, 64);
  g.fillStyle = "#d5e8e2";
  g.font = font(500, 32);
  g.fillText(`메타버스 학원 · ${c.date}`, PAD, 172);
  g.fillStyle = "#ffffff";
  g.font = font(700, 40);
  g.fillText(`끝낸 강의 ${c.lessonsDone} / ${c.lessonsAll}     명소 도장 ${c.stamps.length} / ${c.stampsAll}`, PAD, 240);

  let y = HEAD;
  const heading = (text: string) => {
    g.textAlign = "left";
    g.fillStyle = "#16211f";
    g.font = font(800, 42);
    g.fillText(text, PAD, y + 40);
    y += 80;
  };
  if (c.courses.length) heading("끝낸 강의");
  for (const x of c.courses) {
    g.fillStyle = "#e6efec";
    g.beginPath();
    g.roundRect(PAD, y, W - PAD * 2, 62, 16);
    g.fill();
    g.fillStyle = "#1f6f5c";
    g.textAlign = "left";
    fitText(g, x.title, PAD + 24, y + 43, 700, 700, 34);
    g.textAlign = "right";
    g.font = font(700, 30);
    g.fillText(`${x.lessons.length} / ${x.all}강${x.certified ? " · 수료" : ""}`, W - PAD - 24, y + 42);
    g.textAlign = "left";
    y += 84;
    const half = (W - PAD * 2) / 2;
    x.lessons.forEach((title, i) => {
      const lx = PAD + 24 + (i % 2) * half;
      const ly = y + Math.floor(i / 2) * ROW + 34;
      g.strokeStyle = "#1f6f5c";
      g.lineWidth = 5;
      g.lineCap = g.lineJoin = "round";
      g.beginPath();
      g.moveTo(lx, ly - 11);
      g.lineTo(lx + 9, ly - 2);
      g.lineTo(lx + 26, ly - 22);
      g.stroke();
      g.fillStyle = "#33413e";
      fitText(g, title, lx + 42, ly, half - 82, 500, 30);
    });
    y += Math.ceil(x.lessons.length / 2) * ROW + 24;
  }

  if (c.stamps.length) {
    heading("모은 명소 도장");
    const r = cell * 0.44;
    g.textAlign = "center";
    c.stamps.forEach((s, i) => {
      g.save();
      g.translate(PAD + ((i % cols) + 0.5) * cell, y + (Math.floor(i / cols) + 0.5) * cell);
      g.rotate((((i * 7) % 5) - 2) * 0.05);
      g.strokeStyle = g.fillStyle = s.ink;
      g.lineWidth = Math.max(2.5, r * 0.055);
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.stroke();
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(0, 0, r * 0.89, 0, Math.PI * 2);
      g.stroke();
      g.font = font(400, r * 0.62);
      g.fillText(s.emoji, 0, 0);
      fitText(g, s.name, 0, r * 0.48, r * 1.5, 800, Math.round(r * 0.27));
      g.restore();
    });
  }
}
