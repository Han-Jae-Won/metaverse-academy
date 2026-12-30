import { BufferAttribute, Color, Euler, Matrix4, Quaternion, Vector3, type BufferGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { SURFACE, surfaceOf, type Surface } from "./surface";

export type Part = {
  geo: BufferGeometry;
  color: string;
  at?: [number, number, number];
  rot?: [number, number, number];
  /** What it is made of. Left out, it is read from the colour (oak looks like wood, warm white like plaster). */
  surf?: Surface;
};

/** Merge coloured parts into one mesh, so a detailed building costs a single draw call. */
export function bake(parts: Part[]): BufferGeometry {
  const c = new Color();
  const list = parts.map(({ geo, color, at = [0, 0, 0], rot = [0, 0, 0], surf }) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    c.set(color);
    layDetail(g, surf ?? surfaceOf(c));
    g.applyMatrix4(new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...rot)), new Vector3(1, 1, 1)));
    const n = g.getAttribute("position").count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(arr, i * 3);
    g.setAttribute("color", new BufferAttribute(arr, 3));
    geo.dispose();
    return g;
  });
  const merged = mergeGeometries(list)!;
  list.forEach((g) => g.dispose());
  return merged;
}

const a = new Vector3();
const b = new Vector3();
const n = new Vector3();

/**
 * Texture coordinates in world units, projected from whichever side each triangle faces, and the
 * surface it shows. Boards run along the part's longest side. A `hipped` roof slopes to all four sides, so its
 * tiles follow each slope. `round` is the radius of a drum, so courses run round it unbroken. Read by `detailed` materials only.
 */
export function layDetail(g: BufferGeometry, surf: Surface, hipped = false, round = 0) {
  const p = g.getAttribute("position");
  const uv = new Float32Array(p.count * 2);
  const kind = new Float32Array(p.count);
  g.computeBoundingBox();
  const size = g.boundingBox!.getSize(new Vector3());
  const long = size.x >= size.y && size.x >= size.z ? 0 : size.y >= size.z ? 1 : 2;
  // parts of one colour should not all show the same knot
  const shift = (size.x * 3.7 + size.y * 1.9 + size.z * 2.3) % 1;
  for (let i = 0; i + 2 < p.count; i += 3) {
    a.fromBufferAttribute(p, i + 1);
    b.fromBufferAttribute(p, i + 2);
    n.fromBufferAttribute(p, i);
    a.sub(n);
    b.sub(n);
    n.crossVectors(a, b).normalize();
    const [nx, ny, nz] = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)];
    const axis = nx > ny && nx > nz ? 0 : ny > nz ? 1 : 2;
    let [u, v] = axis === 0 ? [2, 1] : axis === 1 ? [0, 2] : [0, 1];
    if (surf === "wood" && u === long) [u, v] = [v, u];
    if (hipped && surf === "roof") [u, v] = nx > nz ? [2, 0] : [0, 2];
    // the ends of a pitched roof are wall, not tiles
    const id = SURFACE[surf === "roof" && !hipped && axis === 0 ? "plaster" : surf];
    const turn = Math.atan2(p.getX(i), p.getZ(i));
    for (let k = i; k < i + 3; k++) {
      if (round && ny < 0.96) {
        const a = Math.atan2(p.getX(k), p.getZ(k)) - turn;
        uv[k * 2] = (turn + Math.atan2(Math.sin(a), Math.cos(a))) * round;
        uv[k * 2 + 1] = p.getY(k) + shift;
        kind[k] = id;
        continue;
      }
      uv[k * 2] = p.getComponent(k, u) + shift;
      uv[k * 2 + 1] = p.getComponent(k, v) + shift;
      kind[k] = id;
    }
  }
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  g.setAttribute("aSurf", new BufferAttribute(kind, 1));
}
