import { BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Shape, type BufferGeometry } from "three";
import { bake, type Part } from "./bake";
import type { Surface } from "./surface";

/** Collects coloured parts in the local frame of whatever is being built, then bakes them into one mesh. */
export class Kit {
  protected parts: Part[] = [];
  private at: [number, number, number] = [0, 0, 0];
  private yaw = 0;
  /** Start building at a place on the ground, with the local front (+z) turned by `yaw`. */
  frame([x, z]: [number, number], yaw = 0, y = 0) {
    this.at = [x, y, z];
    this.yaw = yaw;
    return this;
  }
  add(geo: BufferGeometry, color: string, x = 0, y = 0, z = 0, surf?: Surface) {
    geo.translate(x, y, z);
    this.parts.push({ geo, color, at: this.at, rot: [0, this.yaw, 0], surf });
    return this;
  }
  box(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, tilt = 0) {
    const g = new BoxGeometry(w, h, d);
    if (tilt) g.rotateX(tilt);
    return this.add(g, color, x, y, z);
  }
  pole(rTop: number, rBottom: number, h: number, color: string, x = 0, y = 0, z = 0, seg = 10) {
    return this.add(new CylinderGeometry(rTop, rBottom, h, seg), color, x, y + h / 2, z);
  }
  cone(r: number, h: number, color: string, x = 0, y = 0, z = 0, seg = 12) {
    return this.add(new ConeGeometry(r, h, seg), color, x, y + h / 2, z);
  }
  /** Pitched roof with its ridge along local x, resting on height y. */
  gable(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, surf: Surface = "roof") {
    const s = new Shape();
    s.moveTo(-d / 2, 0);
    s.lineTo(d / 2, 0);
    s.lineTo(0, h);
    s.closePath();
    const g = new ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
    g.translate(0, 0, -w / 2);
    g.rotateY(Math.PI / 2);
    return this.add(g, color, x, y, z, surf);
  }
  get size() {
    return this.parts.length;
  }
  bake() {
    return bake(this.parts);
  }
}
