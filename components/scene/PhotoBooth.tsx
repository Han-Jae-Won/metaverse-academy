"use client";

import { useFrame } from "@react-three/fiber";
import { create } from "zustand";

/** Souvenir photo of the 3D view with a postcard frame and caption. */
export const photoRequest: { current: { title: string; sub: string; at: number } | null } = { current: null };
export const usePhoto = create<{ url: string | null; title: string }>(() => ({ url: null, title: "" }));

export function takePhoto(title: string, sub: string) {
  // give the camera a moment to settle after the panel closes
  photoRequest.current = { title, sub, at: performance.now() + 700 };
}

/** Lives inside the Canvas: renders one frame and copies it out while the drawing buffer is still valid. */
export function PhotoBooth() {
  useFrame(({ gl, scene, camera }) => {
    const req = photoRequest.current;
    if (!req || performance.now() < req.at) return;
    photoRequest.current = null;
    gl.render(scene, camera);
    const src = gl.domElement;
    const W = 1280;
    const H = Math.round((W * src.height) / src.width);
    const pad = 36;
    const foot = 120;
    const c = document.createElement("canvas");
    c.width = W + pad * 2;
    c.height = H + pad + foot;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fffdf7";
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(src, pad, pad, W, H);
    g.fillStyle = "#1e293b";
    g.font = "bold 44px sans-serif";
    g.textBaseline = "middle";
    g.fillText(req.title, pad + 4, H + pad + 48);
    g.fillStyle = "#64748b";
    g.font = "28px sans-serif";
    g.fillText(req.sub, pad + 4, H + pad + 92);
    g.textAlign = "right";
    g.fillStyle = "#b45309";
    g.font = "bold 28px sans-serif";
    g.fillText("🏫 메타버스 학원", c.width - pad - 4, H + pad + 92);
    usePhoto.setState({ url: c.toDataURL("image/jpeg", 0.9), title: req.title });
  });
  return null;
}
