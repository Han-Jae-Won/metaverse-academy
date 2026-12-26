"use client";

import type { CardStyle } from "./postcard";

export type CardText = { place: string; city: string; flag: string; emoji: string; name: string; date: string; message: string; stamped: boolean; /** A finished themed walk this place belongs to. */ walk?: string };

const FACE = '"Pretendard Variable", "Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
const font = (w: number, s: number) => `${w} ${s}px ${FACE}`;
const PAD = 44;
const FOOT = 236;

/** Draws a finished postcard: photo on top, writing on the left, stamp and postmark on the right. */
export async function drawPostcard(cv: HTMLCanvasElement, photo: HTMLImageElement, style: CardStyle, t: CardText) {
  // the web font arrives in pieces, one for each group of letters
  await document.fonts.load(font(700, 40), `${t.place}${t.name}${t.message}${t.city}메타버스 학원 여권 도장 산책 완주 ${t.walk ?? ""}`).catch(() => {});
  const W = photo.naturalWidth + PAD * 2;
  const H = photo.naturalHeight + PAD + FOOT;
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d")!;
  g.fillStyle = style.paper;
  g.fillRect(0, 0, W, H);
  edge(g, style, W, H);
  g.drawImage(photo, PAD, PAD, photo.naturalWidth, photo.naturalHeight);
  if (t.walk) ribbon(g, t.walk, PAD, PAD + 28);

  const top = H - FOOT;
  const right = W - PAD;
  const stampW = 132;
  const textW = right - stampW - (t.stamped ? 120 : 40) - PAD;
  g.textBaseline = "alphabetic";
  g.textAlign = "left";
  g.fillStyle = style.ink;
  fitText(g, t.message || `${t.place}에서`, PAD + 4, top + 82, textW, 800, 50);
  g.fillStyle = style.sub;
  fitText(g, `${t.flag} ${t.message ? `${t.place}, ` : ""}${t.city}`, PAD + 4, top + 134, textW, 600, 30);
  fitText(g, `${t.date} · ${t.name} · 메타버스 학원`, PAD + 4, top + 178, textW, 500, 26);

  postage(g, right - stampW, top + 32, stampW, 156, t);
  if (t.stamped) postmark(g, right - stampW - 26, top + 122, 62, t, style);
}

/** A flag over the corner of the photo that names the finished walk. */
function ribbon(g: CanvasRenderingContext2D, walk: string, x: number, y: number) {
  const text = `${walk} 완주`;
  const h = 64;
  g.font = font(800, 32);
  const w = g.measureText(text).width + 74;
  g.fillStyle = "#1f6f5c";
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + w, y);
  g.lineTo(x + w - 22, y + h / 2);
  g.lineTo(x + w, y + h);
  g.lineTo(x, y + h);
  g.closePath();
  g.fill();
  g.fillStyle = "#ffffff";
  g.textAlign = "left";
  g.textBaseline = "middle";
  g.fillText(text, x + 24, y + h / 2 + 1);
}

/** One line, made smaller until it fits. */
function fitText(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, weight: number, size: number) {
  let s = size;
  for (g.font = font(weight, s); s > 18 && g.measureText(text).width > max; ) g.font = font(weight, --s);
  g.fillText(text, x, y, max);
}

function edge(g: CanvasRenderingContext2D, style: CardStyle, W: number, H: number) {
  const [a, b] = style.accents;
  if (style.edge === "airmail") {
    // slanted red and blue bars all the way round
    const band = 20;
    g.save();
    g.beginPath();
    g.rect(0, 0, W, H);
    g.rect(band, band, W - band * 2, H - band * 2);
    g.clip("evenodd");
    for (let i = 0, x = -H; x < W + H; x += 34, i++) {
      if (i % 2) continue;
      g.fillStyle = i % 4 ? b : a;
      g.beginPath();
      g.moveTo(x, H);
      g.lineTo(x + 34, H);
      g.lineTo(x + 34 + H, 0);
      g.lineTo(x + H, 0);
      g.fill();
    }
    g.restore();
  } else if (style.edge === "film") {
    g.fillStyle = a;
    const n = Math.round(W / 56);
    for (let i = 0; i < n; i++)
      for (const y of [11, H - 33]) {
        g.beginPath();
        g.roundRect(((i + 0.5) * W) / n - 14, y, 28, 22, 5);
        g.fill();
      }
  } else if (style.edge === "double") {
    g.strokeStyle = a;
    g.lineWidth = 14;
    g.strokeRect(10, 10, W - 20, H - 20);
    g.strokeStyle = b;
    g.lineWidth = 4;
    g.strokeRect(26, 26, W - 52, H - 52);
  } else {
    g.strokeStyle = a;
    g.lineWidth = 5;
    g.strokeRect(16, 16, W - 32, H - 32);
  }
  if (style.sprinkle) {
    g.textAlign = "center";
    g.textBaseline = "middle";
    const list = style.sprinkle;
    const n = Math.round(W / 130);
    for (let i = 0; i < n; i++) {
      g.font = font(400, 24 + ((i * 7) % 3) * 5);
      g.fillText(list[i % list.length], ((i + 0.5) * W) / n, 21);
      g.fillText(list[(i + 1) % list.length], ((i + 0.5) * W) / n, H - 21);
    }
  }
}

/** A postage stamp with a perforated edge. */
function postage(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: CardText) {
  g.save();
  g.shadowColor = "rgb(0 0 0 / 0.22)";
  g.shadowBlur = 8;
  g.shadowOffsetY = 2;
  g.fillStyle = "#ffffff";
  g.beginPath();
  const bite = 6;
  const across = Math.round(w / 16);
  const down = Math.round(h / 16);
  g.moveTo(x, y);
  for (let i = 0; i < across; i++) g.arc(x + ((i + 0.5) * w) / across, y, bite, Math.PI, 0, true);
  g.lineTo(x + w, y);
  for (let i = 0; i < down; i++) g.arc(x + w, y + ((i + 0.5) * h) / down, bite, -Math.PI / 2, Math.PI / 2, true);
  g.lineTo(x + w, y + h);
  for (let i = across - 1; i >= 0; i--) g.arc(x + ((i + 0.5) * w) / across, y + h, bite, 0, Math.PI, true);
  g.lineTo(x, y + h);
  for (let i = down - 1; i >= 0; i--) g.arc(x, y + ((i + 0.5) * h) / down, bite, Math.PI / 2, -Math.PI / 2, true);
  g.closePath();
  g.fill();
  g.restore();
  g.fillStyle = "#dcebe6";
  g.fillRect(x + 13, y + 13, w - 26, h - 26);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#16211f";
  g.font = font(400, 58);
  g.fillText(t.emoji, x + w / 2, y + h / 2 - 12);
  fitText(g, t.place, x + w / 2, y + h - 32, w - 36, 700, 19);
}

/** The passport stamp of this place, half over the postage stamp like a real postmark. */
function postmark(g: CanvasRenderingContext2D, x: number, y: number, r: number, t: CardText, style: CardStyle) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.22);
  g.globalAlpha = 0.85;
  const ink = style.id === "film" || style.id === "night" ? "#e5484d" : "#b3261e";
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineWidth = 5;
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 2;
  g.beginPath();
  g.arc(0, 0, r - 9, 0, Math.PI * 2);
  g.stroke();
  g.textAlign = "center";
  g.textBaseline = "middle";
  fitText(g, t.place, 0, -14, r * 1.45, 800, 24);
  fitText(g, "방문 도장", 0, 14, r * 1.3, 700, 20);
  g.restore();
}
