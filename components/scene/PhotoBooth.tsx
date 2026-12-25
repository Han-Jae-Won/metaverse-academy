"use client";

import { useFrame } from "@react-three/fiber";
import { create } from "zustand";
import { useStore } from "@/lib/store";

/** Seconds to strike a pose between pressing the button and the picture. */
export const POSE_SECONDS = 3;
const LONG_SIDE = 1320;

type Photo = {
  /** Landmark a picture is about to be taken at, and when (performance.now). */
  aim: { landmarkId: string; at: number } | null;
  /** The picture just taken, waiting to become a postcard. */
  shot: { landmarkId: string; url: string } | null;
};
export const usePhoto = create<Photo>(() => ({ aim: null, shot: null }));

/** Closes the window and counts down, so there is time to pose. The picture opens in the postcard maker. */
export function takePhoto(landmarkId: string) {
  useStore.getState().setPanel(null);
  usePhoto.setState({ aim: { landmarkId, at: performance.now() + POSE_SECONDS * 1000 }, shot: null });
}

/** Lives inside the Canvas: renders one frame and copies it out while the drawing buffer is still valid. */
export function PhotoBooth() {
  useFrame(({ gl, scene, camera }) => {
    const { aim } = usePhoto.getState();
    if (!aim) return;
    const st = useStore.getState();
    const away = st.nearby !== `landmark:${aim.landmarkId}`;
    if (away || st.panel) {
      usePhoto.setState({ aim: null });
      if (away) st.showToast("명소에서 멀어져서 사진을 멈췄어요. 원 안에서 다시 찍어 주세요.");
      return;
    }
    if (performance.now() < aim.at) return;
    gl.render(scene, camera);
    const src = gl.domElement;
    // the middle of the screen, in the shape of a postcard
    const ratio = src.width >= src.height ? 3 / 2 : 2 / 3;
    const sw = Math.min(src.width, src.height * ratio);
    const sh = sw / ratio;
    const c = document.createElement("canvas");
    c.width = ratio > 1 ? LONG_SIDE : Math.round(LONG_SIDE * ratio);
    c.height = Math.round(c.width / ratio);
    c.getContext("2d")!.drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, 0, 0, c.width, c.height);
    usePhoto.setState({ aim: null, shot: { landmarkId: aim.landmarkId, url: c.toDataURL("image/jpeg", 0.92) } });
    st.setPanel("postcard");
  });
  return null;
}
