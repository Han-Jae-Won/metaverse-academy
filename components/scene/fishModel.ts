import { ConeGeometry, SphereGeometry } from "three";
import { bake, type Part } from "./bake";

/** A small fish swimming toward +z, about 1.1 long. White, so each one can be tinted. */
export const fishGeo = bake([
  { geo: new SphereGeometry(0.3, 12, 8).scale(0.42, 0.62, 1.25), color: "#ffffff" },
  { geo: new ConeGeometry(0.24, 0.32, 4).scale(0.25, 1, 1), color: "#e8e8e8", at: [0, 0, -0.46], rot: [Math.PI / 2, 0, 0] },
  { geo: new ConeGeometry(0.14, 0.24, 4).scale(0.25, 1, 1.2), color: "#e8e8e8", at: [0, 0.22, 0], rot: [-0.4, 0, 0] },
  { geo: new SphereGeometry(0.04, 6, 6), color: "#101010", at: [0.1, 0.05, 0.24] },
  { geo: new SphereGeometry(0.04, 6, 6), color: "#101010", at: [-0.1, 0.05, 0.24] },
]);

/** A dolphin swimming toward +z, about 2.6 long. */
export const dolphinGeo = (() => {
  const back = "#5d7f95";
  const parts: Part[] = [
    { geo: new SphereGeometry(0.42, 16, 12).scale(0.85, 0.9, 2.5), color: back },
    { geo: new SphereGeometry(0.38, 14, 10).scale(0.78, 0.8, 2.3), color: "#e4edf1", at: [0, -0.1, 0.06] },
    { geo: new SphereGeometry(0.14, 10, 8).scale(0.8, 0.6, 1.9), color: back, at: [0, -0.02, 1.13] },
    { geo: new ConeGeometry(0.26, 0.5, 4).scale(0.2, 1, 1), color: "#4c6d82", at: [0, 0.48, -0.12], rot: [-0.5, 0, 0] },
    { geo: new ConeGeometry(0.2, 0.55, 4).scale(1, 1, 0.22), color: "#4c6d82", at: [0.38, -0.12, 0.38], rot: [-0.4, 0, -2.1] },
    { geo: new ConeGeometry(0.2, 0.55, 4).scale(1, 1, 0.22), color: "#4c6d82", at: [-0.38, -0.12, 0.38], rot: [-0.4, 0, 2.1] },
    { geo: new ConeGeometry(0.42, 0.5, 4).scale(1.35, 1, 0.16), color: "#4c6d82", at: [0, 0, -1.16], rot: [Math.PI / 2, 0, 0] },
    { geo: new SphereGeometry(0.045, 6, 6), color: "#101820", at: [0.3, 0.04, 0.72] },
    { geo: new SphereGeometry(0.045, 6, 6), color: "#101820", at: [-0.3, 0.04, 0.72] },
  ];
  return bake(parts);
})();
