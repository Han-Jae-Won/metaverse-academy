"use client";

/** Small helpers shared by the pictures drawn on a canvas: study code card, learning card, postcards. */
const FACE = '"Pretendard Variable", "Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
export const font = (w: number, s: number) => `${w} ${s}px ${FACE}`;

/** The web font arrives in pieces, one for each group of letters. Ask for those in `text` before drawing. */
export const loadFont = (text: string) => document.fonts.load(font(700, 40), text).catch(() => {});

/** One line, made smaller until it fits. */
export function fitText(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, weight: number, size: number) {
  let s = size;
  for (g.font = font(weight, s); s > 12 && g.measureText(text).width > max; ) g.font = font(weight, --s);
  g.fillText(text, x, y, max);
}

export const toPng = (cv: HTMLCanvasElement) => new Promise<Blob>((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error("no image"))), "image/png"));

export function download(image: Blob, filename: string) {
  const url = URL.createObjectURL(image);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
