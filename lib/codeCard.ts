"use client";

import { fitText, font, loadFont, toPng } from "./cardArt";

/** The study code as a picture to keep. It has no nickname on it, so a lost card does not say whose it is. */
export async function codeCard(code: string, site: string): Promise<Blob> {
  const title = "메타버스 학원 학습 코드";
  const how = ["다른 기기에서 이어서 하려면", "‘기록 저장·이어하기’를 누르고 이 코드를 넣어요."];
  const warn = "이 코드는 열쇠예요. 다른 사람에게 보여 주지 마세요.";
  await loadFont(title + how.join("") + warn);
  const W = 1200;
  const H = 750;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#16211f";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#fffdf5";
  g.beginPath();
  g.roundRect(36, 36, W - 72, H - 72, 40);
  g.fill();
  g.textAlign = "center";
  g.fillStyle = "#1f6f5c";
  g.font = font(800, 50);
  g.fillText(title, W / 2, 146);
  g.fillStyle = "#e6efec";
  g.beginPath();
  g.roundRect(90, 200, W - 180, 190, 28);
  g.fill();
  g.fillStyle = "#16211f";
  g.font = "800 98px ui-monospace, Menlo, Consolas, monospace";
  g.fillText(code, W / 2, 330, W - 240);
  g.fillStyle = "#33413e";
  how.forEach((line, i) => fitText(g, line, W / 2, 462 + i * 50, W - 200, 600, 36));
  g.fillStyle = "#b3261e";
  fitText(g, warn, W / 2, 594, W - 200, 800, 38);
  g.fillStyle = "#5b6966";
  fitText(g, site, W / 2, 660, W - 200, 500, 30);
  return toPng(cv);
}
