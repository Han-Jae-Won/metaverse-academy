import { BufferAttribute, Color, Euler, Matrix4, Quaternion, Vector3, type BufferGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Part = {
  geo: BufferGeometry;
  color: string;
  at?: [number, number, number];
  rot?: [number, number, number];
};

/** Merge coloured parts into one mesh, so a detailed building costs a single draw call. */
export function bake(parts: Part[]): BufferGeometry {
  const c = new Color();
  const list = parts.map(({ geo, color, at = [0, 0, 0], rot = [0, 0, 0] }) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...rot)), new Vector3(1, 1, 1)));
    c.set(color);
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
