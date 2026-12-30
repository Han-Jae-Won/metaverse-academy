import { Color, MeshStandardMaterial, Vector3, type MeshStandardMaterialParameters, type WebGLProgramParametersWithUniforms } from "three";
import { isWebGPUActive } from "@/lib/graphics";
import { ZONES, type Zone } from "@/lib/world/map";
import { painted, ready, windTime, withWorldPos } from "./materials";

/** Slopes of a rippled surface in R and G, lacy foam in B. */
const waterTex = painted("water", false, 4);

const COMMON = /* glsl */ `
uniform sampler2D uWater; uniform float uFlow; uniform float uReady;
varying vec3 vWorldPosN;
vec3 foamAt(vec2 p, float t){
  // two drifting layers, so the lace keeps opening and closing
  float a = texture2D(uWater, p * 0.16 + vec2(t * 0.011, t * 0.006)).b;
  float b = texture2D(uWater, vec2(-p.y, p.x) * 0.23 - vec2(t * 0.009, 0.0)).b;
  return vec3(a, b, max(a, b * 0.8));
}
`;

const setup = (shader: WebGLProgramParametersWithUniforms) => {
  Object.assign(shader.uniforms, { uWater: { value: waterTex }, uFlow: windTime, uReady: ready });
  withWorldPos(shader);
};

type Opts = {
  /** Water you can look into, close to the edge, and far out. */
  shallow: string;
  deep: string;
  /** What shows through at the very edge. */
  bed: string;
  /** Reach of the shallows, in world units from the edge. */
  shelf: [number, number];
  /** Height of the ripples: 1 for the open sea. */
  chop: number;
  /** Ripple size against the open sea. */
  size?: number;
  /** A round pool [x, z, r]; left out, it is the sea round the islands. */
  pool?: [number, number, number];
  /** Water you can see through [x, z, r], for diving. */
  clear?: [number, number, number];
  params?: MeshStandardMaterialParameters;
};

/** Where the islands dip under the sea (see Land). */
const EDGE = 2.1;
const coast = (z: Zone) => new Vector3(z.pos[0], z.pos[1], z.r);

/** Moving water: ripples that catch the sun, a bed that shows through near the edge, and foam where it laps the shore. */
export function water({ shallow, deep, bed, shelf, chop, size = 1, pool, clear, params }: Opts) {
  const mat = new MeshStandardMaterial({ color: deep, roughness: 0.16, metalness: 0, envMapIntensity: 1.6, transparent: !!clear, ...params });
  if (isWebGPUActive()) return mat;
  mat.onBeforeCompile = (shader) => {
    setup(shader);
    Object.assign(shader.uniforms, {
      uShallow: { value: new Color(shallow) },
      uBed: { value: new Color(bed) },
      uShelf: { value: shelf },
      uPool: { value: new Vector3(...(pool ?? [0, 0, 0])) },
      uClear: { value: new Vector3(...(clear ?? [0, 0, 0])) },
      uCoast: { value: ZONES.map(coast) },
    });
    const offshore = pool
      ? "float off = uPool.z - length(p - uPool.xy);"
      : `float off = 1e5; vec3 isle = vec3(0.0);
         for (int i = 0; i < ${ZONES.length}; i++) { float d = length(p - uCoast[i].xy) - uCoast[i].z; if (d < off) { off = d; isle = uCoast[i]; } }
         if (off < 40.0) {
           // the same wobble as coastR()
           float a = atan(p.y - isle.y, p.x - isle.x), k = isle.x * 0.013 + isle.y * 0.007;
           off -= isle.z * (0.022 * sin(3.0 * a + k) + 0.016 * sin(5.0 * a + 2.0 * k + 1.0));
         }
         off -= ${EDGE.toFixed(1)};`;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${COMMON}\nuniform vec3 uShallow; uniform vec3 uBed; uniform vec2 uShelf; uniform vec3 uPool; uniform vec3 uClear; uniform vec3 uCoast[${ZONES.length}];\nvec2 wSlope; float wFoam;`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          vec2 p = vWorldPosN.xz;
          ${offshore}
          float t = uFlow;
          vec2 q = p * ${(1 / size).toFixed(3)};
          vec4 big = texture2D(uWater, q * 0.021 + vec2(t * 0.0035, t * 0.0022));
          vec4 mid = texture2D(uWater, vec2(q.x * 0.83 - q.y * 0.56, q.x * 0.56 + q.y * 0.83) * 0.071 - vec2(t * 0.009, t * 0.004));
          vec4 fine = texture2D(uWater, q * 0.24 + vec2(t * 0.02, -t * 0.013));
          vec2 m = mid.rg - 0.5;
          wSlope = ((big.rg - 0.5) * 0.30 + vec2(m.x * 0.83 + m.y * 0.56, m.y * 0.83 - m.x * 0.56) * 0.36 + (fine.rg - 0.5) * 0.22) * ${chop.toFixed(2)} * uReady;
          // the edge calms the ripples
          wSlope *= 0.35 + 0.65 * smoothstep(0.0, 5.0, off);
          float d = smoothstep(uShelf.x, uShelf.y, off + (big.g - 0.5) * 4.0 * ${chop.toFixed(2)});
          vec3 c = mix(uShallow, diffuseColor.rgb, d);
          // sunlight drawn into a net on the bed
          float net = foamAt(p * 1.3 + wSlope * 6.0, t * 2.0).z;
          float see = 1.0 - smoothstep(0.0, uShelf.y * 0.55, off);
          c = mix(c, uBed * (0.62 + 0.75 * net * net), see * 0.85);
          c *= 0.90 + 0.42 * (wSlope.x + wSlope.y) + 0.16 * big.b;
          ${
            pool
              ? "wFoam = 0.0;"
              : `// the water's edge slides up and down the sand, with a trail of lace behind it
          float wave = 0.5 + 0.5 * sin(t * 0.75 + big.r * 9.0);
          float lace = foamAt(p, t).z;
          float rim = smoothstep(0.55, 0.0, abs(off - 0.35 - wave * 0.9));
          float trail = smoothstep(0.0, 0.8, off) * (1.0 - smoothstep(1.0, 6.5, off + wave * 2.0));
          wFoam = clamp(rim * (0.45 + 0.6 * lace) + trail * smoothstep(0.30, 0.75, lace) * 0.8, 0.0, 1.0) * uReady;
          c = mix(c, vec3(0.86, 0.91, 0.92), wFoam);`
          }
          diffuseColor.rgb = c;
          ${
            clear
              ? `float reef = 1.0 - smoothstep(uClear.z * 0.7, uClear.z, length(p - uClear.xy));
          diffuseColor.rgb = mix(diffuseColor.rgb, uShallow * (1.1 + 1.6 * net * net), reef);
          diffuseColor.a = 1.0 - reef * (0.52 - 0.3 * net);`
              : ""
          }
        }`,
      )
      // far ripples are smaller than a pixel, which is what makes a rough, broad sun path
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor + 0.16 * smoothstep(12.0, 120.0, length(vViewPosition)), 0.95, wFoam);")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = normalize((viewMatrix * vec4(-wSlope.x, 1.0, -wSlope.y, 0.0)).xyz);");
  };
  mat.customProgramCacheKey = () => `water-${chop}-${size}-${pool ? "pool" : "sea"}-${!!clear}`;
  return mat;
}

/**
 * For waves, wakes and splashes built from moving points: pale colours break up into lace, and the rest
 * gets the same ripples as the sea. `slide` moves the lace along x, for water that streams past.
 */
export function foamy(mat: MeshStandardMaterial, slide: { value: number } = { value: 0 }, eaten = 0.85) {
  if (isWebGPUActive()) return mat;
  mat.onBeforeCompile = (shader) => {
    setup(shader);
    shader.uniforms.uSlide = slide;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${COMMON}\nuniform float uSlide; vec3 wBend; float wWhite;`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          vec3 w = vWorldPosN;
          vec2 p = vec2(w.x + uSlide, w.z + w.y * 0.9);
          float lace = foamAt(p * 1.5, uFlow * 2.0).z;
          float crumbs = texture2D(uWater, p * 0.9 + 0.3).b;
          wWhite = smoothstep(0.55, 0.96, diffuseColor.r);
          float body = clamp(lace * 0.9 + crumbs * 0.35 + (wWhite - 0.72) * 1.6, 0.0, 1.0);
          #ifdef USE_COLOR_ALPHA
            diffuseColor.a *= mix(1.0, body, wWhite * ${eaten.toFixed(2)} * uReady);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.90, 0.94, 0.95), wWhite);
          #else
            // with nothing behind it to show, the gaps in the foam are water
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.10, 0.36, 0.42), vec3(0.90, 0.94, 0.95), body), wWhite * uReady);
          #endif
          vec2 a = texture2D(uWater, p * 0.17 + vec2(uFlow * 0.02, 0.0)).rg - 0.5;
          vec2 b = texture2D(uWater, p.yx * 0.45 - vec2(0.0, uFlow * 0.03)).rg - 0.5;
          wBend = vec3(a.x + b.x * 0.6, (crumbs - 0.4) * wWhite, a.y + b.y * 0.6) * 0.55 * uReady;
        }`,
      )
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.95, wWhite);")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = normalize(normal + (viewMatrix * vec4(wBend, 0.0)).xyz);");
  };
  mat.customProgramCacheKey = () => `foamy-${eaten}`;
  return mat;
}

/** Foam lying flat on the water: for discs of radius 1, ragged at the edge and full of holes. */
export function lace(opacity: number) {
  const mat = new MeshStandardMaterial({ color: "#e9f1f2", roughness: 1, transparent: true, opacity, depthWrite: false });
  if (isWebGPUActive()) return mat;
  mat.onBeforeCompile = (shader) => {
    setup(shader);
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vDisc;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvDisc = position.xz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${COMMON}\nvarying vec2 vDisc;`)
      .replace("#include <color_fragment>", "#include <color_fragment>\n{ float holes = foamAt(vWorldPosN.xz * 1.7, uFlow * 2.0).z + texture2D(uWater, vWorldPosN.xz * 0.8).b * 0.5; diffuseColor.a *= smoothstep(0.12, 0.62, holes) * (1.0 - smoothstep(0.35, 1.0, length(vDisc))); }");
  };
  mat.customProgramCacheKey = () => "lace";
  return mat;
}
