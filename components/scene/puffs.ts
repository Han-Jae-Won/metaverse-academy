import { CircleGeometry, DoubleSide, MeshLambertMaterial, MeshStandardMaterial, Object3D, type InstancedMesh } from "three";
import { isWebGPUActive } from "@/lib/graphics";
import { painted, ready, windTime } from "./materials";

/** One soft ball of smoke, steam or spray. Always drawn turned to the camera. */
export const puffGeo = new CircleGeometry(1, 12);

const cloudTex = painted("detail");

/**
 * Material for an instanced `puffGeo`: ragged soft balls lit as if they were round. An instance's x scale is its
 * size and its y scale, as a share of that, how solid it is; `putPuff` sets both. `cheap` ones are lit more simply, for phones.
 */
export function puffMat(color: string, opts: { glow?: number; ragged?: number; cheap?: boolean } = {}) {
  const { glow = 0.12, ragged = 1, cheap = false } = opts;
  const look = { color, transparent: true, depthWrite: false, side: DoubleSide, emissive: color, emissiveIntensity: glow, opacity: 1 };
  const mat = cheap ? new MeshLambertMaterial(look) : new MeshStandardMaterial({ roughness: 1, ...look });
  if (isWebGPUActive()) {
    mat.opacity = 0.25;
    return mat;
  }
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uCloud: { value: cloudTex }, uFlow: windTime, uReady: ready });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vAt; varying float vSolid; varying float vSeed;")
      .replace(
        "#include <project_vertex>",
        `vec4 mvPosition = vec4(0.0, 0.0, 0.0, 1.0);
        vAt = position.xy; vSolid = 1.0; vSeed = 0.0;
        float wide = 1.0;
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
          wide = length(instanceMatrix[0].xyz);
          vSolid = length(instanceMatrix[1].xyz) / max(wide, 1e-5);
          vSeed = float(gl_InstanceID) * 0.37;
        #endif
        mvPosition = modelViewMatrix * mvPosition;
        mvPosition.xy += position.xy * wide;
        gl_Position = projectionMatrix * mvPosition;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uCloud; uniform float uFlow; uniform float uReady; varying vec2 vAt; varying float vSolid; varying float vSeed;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float far2 = dot(vAt, vAt);
        {
          float a = texture2D(uCloud, vAt * 0.16 + vec2(vSeed, vSeed * 1.7 + uFlow * 0.01)).r;
          float b = texture2D(uCloud, vAt * 0.38 + vec2(vSeed * 2.3, uFlow * 0.02)).r;
          float edge = sqrt(far2) + (0.58 - a * 0.6 - b * 0.4) * ${(2.2 * ragged).toFixed(2)} * uReady;
          diffuseColor.a = vSolid * (1.0 - smoothstep(0.15, 0.95, edge)) * (1.0 - smoothstep(0.7, 1.0, far2));
          diffuseColor.rgb *= 0.8 + 0.35 * a;
          if (diffuseColor.a < 0.01) discard;
        }`,
      )
      .replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vec3(vAt * 0.8, sqrt(max(0.05, 1.0 - far2 * 0.64))));\nvec3 nonPerturbedNormal = normal;");
  };
  mat.customProgramCacheKey = () => `puff-${ragged}-${cheap}`;
  return mat;
}

const o = new Object3D();
/** Place one ball: where, how big across, how solid (0..1). */
export function putPuff(m: InstancedMesh, i: number, x: number, y: number, z: number, size: number, solid: number) {
  o.position.set(x, y, z);
  o.scale.set(size, size * Math.max(0.001, solid), size);
  if (size < 0.001 || solid < 0.004) o.scale.setScalar(0);
  o.updateMatrix();
  m.setMatrixAt(i, o.matrix);
}
