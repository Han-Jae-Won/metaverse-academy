import { ConeGeometry, CylinderGeometry, MeshStandardMaterial, SphereGeometry } from "three";
import type { Part } from "./bake";

/** Shapes the village animals and the zoo animals are built from. */
export const fur = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
export type V3 = [number, number, number];
export const ball = (color: string, size: V3, at: V3, rot?: V3, detail = 14): Part => ({ geo: new SphereGeometry(0.5, detail, Math.ceil(detail * 0.7)).scale(...size), color, at, rot });
export const rod = (color: string, top: number, bottom: number, h: number, at: V3, rot?: V3): Part => ({ geo: new CylinderGeometry(top, bottom, h, 8), color, at, rot });
export const spike = (color: string, r: number, h: number, at: V3, rot?: V3, seg = 8): Part => ({ geo: new ConeGeometry(r, h, seg), color, at, rot });
export const both = (f: (s: 1 | -1) => Part[]): Part[] => [...f(1), ...f(-1)];
/** Shiny dark eyes with a highlight, big enough to read from the camera. */
export const eyes = (x: number, y: number, z: number, r = 0.1): Part[] =>
  both((s) => [ball("#1b1f27", [r, r * 1.15, r * 0.7], [s * x, y, z], undefined, 8), ball("#ffffff", [r * 0.35, r * 0.35, r * 0.3], [s * x + r * 0.15, y + r * 0.25, z + r * 0.32], undefined, 6)]);
