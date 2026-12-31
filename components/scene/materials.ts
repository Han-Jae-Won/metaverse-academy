import { Color, DoubleSide, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, Texture, type MeshStandardMaterialParameters, type WebGLProgramParametersWithUniforms } from "three";
import { isWebGPUActive } from "@/lib/graphics";

/**
 * Procedural surface detail without UVs: a world-space noise
 * that darkens and tints the base colour, so flat-coloured stone, grass and
 * roads get patches, streaks and wear like real surfaces seen from afar.
 */
const NOISE = /* glsl */ `
varying vec3 vWorldPosN;
uniform sampler2D uDetail;
// cloudy noise from the plaster picture, 0..1 round 0.5; far cheaper on a phone than working it out per pixel
float fbmN(vec3 p){ return clamp(0.5 + (texture2D(uDetail, (p.xz + p.y * vec2(0.71, 0.37)) * 0.2).r - 0.571) * 0.91, 0.0, 1.0); }
`;

/** 0 until every painted texture has arrived, so surfaces fade from their flat colour instead of flashing black. */
export const ready = { value: 0 };
let waiting = 0;

/** A tiling picture from public/textures (made by scripts/textures/build.py). `slant` keeps ground sharp into the distance, but costs phones dearly. */
export function painted(name: string, srgb = false, slant = 1): Texture {
  const t = new Texture();
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = slant;
  if (srgb) t.colorSpace = SRGBColorSpace;
  if (typeof Image === "undefined") return t;
  waiting++;
  const img = new Image();
  img.onload = () => {
    t.image = img;
    t.needsUpdate = true;
    if (--waiting === 0) ready.value = 1;
  };
  img.src = `/textures/${name}.webp`;
  return t;
}

const detailTex = painted("detail");
const reliefTex = painted("relief");

/** Bend the shading normal along the slope of a height, from how it changes between neighbouring pixels. */
const BUMP = /* glsl */ `
vec3 bumpN(vec3 n, float h, float k){
  vec3 dx = dFdx(vViewPosition), dy = dFdy(vViewPosition);
  vec3 r1 = cross(dy, n), r2 = cross(n, dx);
  float det = dot(dx, r1);
  // far away the height changes faster than the pixels, which would sparkle
  float hx = clamp(dFdx(h), -0.5, 0.5), hy = clamp(dFdy(h), -0.5, 0.5);
  vec3 g = sign(det) * (hx * r1 + hy * r2) * k;
  return normalize(max(abs(det), 1e-9) * n + g);
}
`;

/** Seconds, for everything that sways or flows. Set once a frame by <Wind>. */
export const windTime = { value: 0 };

/** How far the camera stands behind the walker, or 0 in views that frame something else. Set by Player every frame. */
export const walkerAt = { value: 0 };

/** Lets you see the walker through a lamp or a bough that comes between them and the camera. Goes with uniform `uWalker`. */
export const SEE_THROUGH = /* glsl */ `
{
  float dist = length(vViewPosition);
  vec2 off = vViewPosition.xy / max(0.1, vViewPosition.z);
  float clear = (1.0 - smoothstep(uWalker - 2.4, uWalker - 1.0, dist)) * (1.0 - smoothstep(0.15, 0.21, length(off * vec2(1.0, 0.65)))) * 0.97;
  float dots = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  if (clear > dots) discard;
}`;

/** SEE_THROUGH for a plain material. */
export function seeThrough<T extends MeshStandardMaterial>(mat: T): T {
  if (isWebGPUActive()) return mat;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWalker = walkerAt;
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uWalker;").replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\n${SEE_THROUGH}`);
  };
  mat.customProgramCacheKey = () => "see-through";
  return mat;
}

export type WeatherOpts = {
  /** Thin out where it would hide the walker (see SEE_THROUGH). Only for slim things: discarding pixels is slow on phones. */
  clear?: boolean;
  /** Show the grain of each part (boards, plaster, stone, tiles). Needs geometry from bake(). */
  detail?: boolean;
  /** Also show masonry, glass fronts, rock, water and gilding (see surface.ts). For landmarks and big rocks. */
  built?: boolean;
  /** world units per noise cell (bigger = larger patches) */
  scale?: number;
  /** how much the colour varies, 0..1 */
  strength?: number;
  /** colour blended into the darker patches (dirt, moss, soot) */
  tint?: string;
  /** darken towards the ground, like grime at the base of walls */
  grime?: number;
};

export function weather<T extends MeshStandardMaterial>(mat: T, opts: WeatherOpts = {}): T {
  if (isWebGPUActive()) return mat;
  const { scale = 2, strength = 0.22, tint = "#5b4a3a", grime = 0, detail = false, built = false, clear = false } = opts;
  const tintC = new Color(tint);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uDetail = { value: detailTex };
    shader.uniforms.uWScale = { value: 1 / scale };
    shader.uniforms.uWStrength = { value: strength };
    shader.uniforms.uWTint = { value: tintC };
    shader.uniforms.uWGrime = { value: grime };
    withWorldPos(shader);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\n${NOISE}\nuniform float uWScale; uniform float uWStrength; uniform vec3 uWTint; uniform float uWGrime;`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          vec3 cloud = texture2D(uDetail, (vWorldPosN.xz + vWorldPosN.y * vec2(0.71, 0.37)) * 0.2 * uWScale).rgb;
          float n = clamp(0.5 + (cloud.r - 0.571) * 0.91, 0.0, 1.0);
          float fine = cloud.b;
          float k = (n - 0.5) * 2.0 * uWStrength + (fine - 0.5) * uWStrength * 0.5;
          diffuseColor.rgb *= 1.0 + k;
          diffuseColor.rgb = mix(diffuseColor.rgb, uWTint * (0.6 + n * 0.4), clamp(-k, 0.0, 1.0) * 0.6);
          float g = uWGrime * (1.0 - smoothstep(0.0, 2.5, vWorldPosN.y));
          diffuseColor.rgb *= 1.0 - g * 0.35;
        }`,
      );
    if (detail) withDetail(shader, built);
    if (clear) {
      shader.uniforms.uWalker = walkerAt;
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uWalker;")
        .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\n${SEE_THROUGH}`);
    }
  };
  // the other options are uniforms, so materials that differ only in those share one program
  mat.customProgramCacheKey = () => `weather-${detail}-${built}-${clear}`;
  return mat;
}

export function withWorldPos(shader: WebGLProgramParametersWithUniforms) {
  shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWorldPosN;").replace(
    "#include <worldpos_vertex>",
    `#include <worldpos_vertex>
        vec4 wpN = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wpN = instanceMatrix * wpN;
        #endif
        vWorldPosN = (modelMatrix * wpN).xyz;`,
  );
}

/** Grain and relief per part, read from the `uv` and `aSurf` that bake() lays down. Colour and height share one picture. */
function withDetail(shader: WebGLProgramParametersWithUniforms, built: boolean) {
  shader.uniforms.uReady = ready;
  if (built) Object.assign(shader.uniforms, { uFlow: windTime, uNight: nightGlow });
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nattribute float aSurf;\nvarying vec2 vDUv; varying float vSurf;")
    .replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
        vSurf = aSurf;
        vDUv = uv * (aSurf < 0.5 ? 0.7 : aSurf < 1.5 ? 0.42 : aSurf < 2.5 ? 1.15 : aSurf < 3.5 ? 0.6 : aSurf < 4.5 ? 0.8 : aSurf < 5.5 ? 0.62 : aSurf < 6.5 ? 0.9 : 1.0);`,
    );
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", `#include <common>\nuniform float uReady; varying vec2 vDUv; varying float vSurf;\nfloat dH; float dK;\n${BUMP}${built ? BUILT_COMMON : ""}`)
    .replace(
      "#include <color_fragment>",
      `#include <color_fragment>
        {
          int s = int(vSurf + 0.5);
          vec4 d = texture2D(uDetail, s > 6 ? vDUv * 0.55 : vDUv);
          float amp = 0.10;
          dH = d.r; dK = 0.012;
          if (s == 1) { amp = 0.16; dK = 0.016; }
          else if (s == 2) { dH = d.g; amp = 0.85; dK = 0.014; }
          else if (s == 3) { dH = d.b; amp = 0.5; dK = 0.018; }
          else if (s == 4) { dH = d.b; amp = 0.18; dK = 0.004; }
          else if (s == 5) { dH = d.a; amp = 1.1; dK = 0.10; }
          else if (s == 6) { dH = d.b; amp = 0.9; dK = 0.05; }
          ${built ? BUILT_COLOR : ""}
          // from afar the relief is finer than a pixel and would only glitter
          dK *= uReady * (1.0 - smoothstep(7.0, 26.0, length(vViewPosition)) * (s == 5 ? 0.5 : 1.0));
          // plain colours in bright paint look like plastic, so real pigment is a little duller
          float luma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(luma), 0.12);
          diffuseColor.rgb *= 1.0 + (dH - 0.5) * amp * uReady;
          // rain marks down upright faces
          float run = texture2D(uDetail, vec2(vWorldPosN.x + vWorldPosN.z, vWorldPosN.y * 0.06) * 0.31).r;
          diffuseColor.rgb *= 1.0 - 0.13 * smoothstep(0.50, 0.75, run);
        }`,
    )
    .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (vSurf > 3.5 && vSurf < 4.5 ? -0.22 : 0.12) + (0.5 - dH) * 0.2, 0.05, 1.0);" + (built ? "\nif (bRough >= 0.0) roughnessFactor = bRough;" : ""))
    .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>" + (built ? "\nmetalnessFactor = max(metalnessFactor, bMetal);" : ""))
    .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>" + (built ? "\ntotalEmissiveRadiance += bGlow;" : ""))
    .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = bumpN(normal, dH, dK);");
}

/** 0 by day, 1 once the lamps are lit: windows of landmarks glow. Set by World. */
export const nightGlow = { value: 0 };

const BUILT_COMMON = /* glsl */ `
uniform float uFlow; uniform float uNight;
float bRough = -1.0; float bMetal = 0.0; vec3 bGlow = vec3(0.0);
float hashB(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
`;
const BUILT_COLOR = /* glsl */ `
          float away = length(vViewPosition);
          if (s == 7) {
            // courses of cut stone
            vec2 b = vDUv / vec2(0.92, 0.40);
            b.x += 0.5 * mod(floor(b.y), 2.0) + 0.13 * hashB(vec2(floor(b.y), 3.0));
            vec2 f = fract(b);
            float gap = min(min(f.x, 1.0 - f.x) * 0.92, min(f.y, 1.0 - f.y) * 0.40);
            float joint = mix(smoothstep(0.004, 0.034, gap), 0.93, smoothstep(14.0, 46.0, away));
            float tone = hashB(floor(b));
            diffuseColor.rgb *= (0.82 + 0.30 * tone) * mix(0.55, 1.0, joint);
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.06, 0.98, 0.86), hashB(floor(b) + 7.0));
            dH = d.b * 0.5 + joint * 0.55; dK = 0.045; amp = 0.55;
          } else if (s == 8) {
            // a curtain wall: panes between thin mullions, each hung a hair differently
            vec2 b = vDUv / vec2(0.44, 0.36);
            vec2 f = fract(b);
            float line = min(min(f.x, 1.0 - f.x) * 0.44, min(f.y, 1.0 - f.y) * 0.36);
            float glassy = mix(smoothstep(0.012, 0.03, line), 0.85, smoothstep(20.0, 70.0, away));
            float id = hashB(floor(b));
            diffuseColor.rgb = mix(diffuseColor.rgb * 1.25, diffuseColor.rgb * (0.42 + 0.34 * id), glassy);
            bRough = mix(0.5, 0.10 + 0.1 * id, glassy); bMetal = 0.75;
            bGlow = vec3(1.0, 0.72, 0.38) * step(0.70, id) * glassy * uNight * (0.12 + 0.34 * hashB(floor(b) + 3.0));
            dH = 0.5; dK = 0.0;
          } else if (s == 9) {
            // weathered rock: layers, cracks where the cloud picture crosses a level, and lichen
            float big = texture2D(uDetail, vDUv * 0.11, 1.0).r;
            float mid = texture2D(uDetail, vDUv * 0.29 + 0.37, 1.0).r;
            float layer = texture2D(uDetail, vec2((vWorldPosN.x + vWorldPosN.z) * 0.03, vWorldPosN.y * 0.33), 1.0).r;
            float crack = min(smoothstep(0.0, 0.045, abs(mid - 0.55)), 0.35 + smoothstep(0.0, 0.06, abs(big - 0.60)));
            diffuseColor.rgb *= (0.90 + 0.14 * min(crack, 1.0)) * (0.66 + 0.6 * layer) * (0.80 + 0.42 * mid);
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.92, 1.0, 0.80), smoothstep(0.5, 0.8, big));
            dH = texture2D(uDetail, vDUv * 0.31, 1.2).b * 0.5 + mid * 0.5; dK = 0.12; amp = 0.4;
          } else if (s == 10) {
            vec2 w = vWorldPosN.xz * 0.23;
            float n1 = texture2D(uDetail, w + vec2(uFlow * 0.012, uFlow * 0.009), 2.0).r;
            float n2 = texture2D(uDetail, w * 1.7 - vec2(uFlow * 0.015, 0.0), 2.0).r;
            dH = n1 + n2; dK = 0.16; amp = 0.12; bRough = 0.06;
          } else if (s == 11) {
            // falling water, in ropes that thin and thicken
            float fall = texture2D(uDetail, vec2(vDUv.x * 0.9, vDUv.y * 0.10 + uFlow * 0.24)).b;
            float rope = texture2D(uDetail, vec2(vDUv.x * 0.35, vDUv.y * 0.03 + uFlow * 0.07)).r;
            diffuseColor.rgb = mix(vec3(0.30, 0.50, 0.56), diffuseColor.rgb, smoothstep(0.30, 0.62, fall * 0.6 + rope * 0.5));
            dH = fall; dK = 0.05; amp = 0.1; bRough = 0.35;
          } else if (s == 12) {
            bMetal = 0.85; bRough = 0.32 + 0.2 * d.b; dH = d.b; dK = 0.010; amp = 0.25;
            bGlow = diffuseColor.rgb * 0.10;
          } else if (s == 13) {
            bRough = 0.08; bMetal = 0.4; dH = 0.5; dK = 0.0;
            float id = hashB(floor(vWorldPosN.xz * 1.3 + vWorldPosN.y * vec2(1.7, 2.3)));
            bGlow = vec3(1.0, 0.68, 0.34) * step(0.35, id) * uNight * 0.55;
          }`;

/** Shared material for anything made with bake(): each part shows its own grain. */
export const grained = (params: MeshStandardMaterialParameters = {}, opts: WeatherOpts = {}) =>
  weathered({ vertexColors: true, roughness: 0.75, ...params }, { scale: 1.6, strength: 0.07, tint: "#8a8072", grime: 0.3, detail: true, ...opts });

/** grained() that also knows masonry, glass, rock, water and gold. Double-sided, for thin roofs and open arches. */
export const builtMat = (params: MeshStandardMaterialParameters = {}, opts: WeatherOpts = {}) => grained({ roughness: 0.82, envMapIntensity: 1.1, side: DoubleSide, ...params }, { built: true, grime: 0.5, ...opts });

// ── ground ───────────────────────────────────────────────────────────────
const grassTex = painted("grass", true, 4);
const earthTex = painted("earth", true, 4);
const slabTex = painted("slabs", true, 4);

const GROUND_COMMON = /* glsl */ `
uniform sampler2D uRelief; uniform float uReady; uniform float uSnow;
varying vec3 vWorldPosN;
// slope of one height channel over the ground, in world units
vec3 groundN(vec2 uv, vec3 ch, float k){
  float e = 1.0 / 1024.0;
  float h0 = dot(texture2D(uRelief, uv).rgb, ch);
  float hx = dot(texture2D(uRelief, uv + vec2(e, 0.0)).rgb, ch) - h0;
  float hz = dot(texture2D(uRelief, uv + vec2(0.0, e)).rgb, ch) - h0;
  return normalize(vec3(-hx * k, 1.0, -hz * k));
}
vec3 snowed(vec3 c, float cover){ return mix(c, vec3(0.80, 0.85, 0.92), cover); }
`;

/**
 * Real-looking ground, laid flat over world x and z.
 * - lawn: grass thinning into bare earth; where the vertex colour is sand (`aLawn` 0) it is a beach
 * - turf: the same, but mown and watered, so without bare patches
 * - earth: trodden footpath
 * - slabs: flagstones
 */
export function ground(kind: "lawn" | "turf" | "earth" | "slabs", params: MeshStandardMaterialParameters = {}, snow = 0) {
  const mat = new MeshStandardMaterial({ roughness: 1, ...params });
  if (isWebGPUActive()) return mat;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uDetail: { value: detailTex },
      uRelief: { value: reliefTex },
      uGrass: { value: grassTex },
      uEarth: { value: earthTex },
      uSlab: { value: slabTex },
      uReady: ready,
      uSnow: { value: snow },
    });
    withWorldPos(shader);
    const lawn = kind === "lawn" || kind === "turf";
    if (lawn)
      shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nattribute float aLawn; varying float vLawn;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLawn = aLawn;");
    const paint = {
      lawn: `
        vec2 g = vWorldPosN.xz;
        float big = fbmN(vec3(g * 0.06, 1.7));
        float mid = fbmN(vec3(g * 0.45, 4.2));
        vec2 ug = g / 3.1;
        // two turns of the same picture, so the tiling does not show
        vec2 ug2 = vec2(g.x * 0.79 - g.y * 0.61, g.x * 0.61 + g.y * 0.79) / 4.3;
        float swap = smoothstep(0.42, 0.58, mid);
        vec3 grass = mix(texture2D(uGrass, ug).rgb, texture2D(uGrass, ug2).rgb, swap) / vec3(0.217, 0.28, 0.052);
        vec3 soil = texture2D(uEarth, g / 4.2).rgb;
        vec3 tint = diffuseColor.rgb;
        // dry and lush patches
        vec3 turf = tint * mix(vec3(1.0), grass, 0.85) * mix(vec3(1.18, 1.04, 0.74), vec3(0.78, 0.92, 0.82), ${kind === "turf" ? "0.45 + 0.3 * big" : "smoothstep(0.3, 0.66, big)"});
        float bare = ${kind === "turf" ? "0.0" : "smoothstep(0.60, 0.74, mid * 0.75 + (1.0 - big) * 0.32) * 0.8"};
        vec3 sand = tint * mix(vec3(1.0), soil / vec3(0.418, 0.309, 0.18), 0.7);
        vec3 c = mix(sand, mix(turf, soil * 0.8, bare), vLawn);
        float cover = uSnow * vLawn * (1.0 - 0.75 * smoothstep(0.60, 0.72, mid + 0.18 * grass.g * 0.3));
        c = snowed(c, cover);
        diffuseColor.rgb = mix(tint, c, uReady);
        bool turfy = vLawn * (1.0 - bare) > 0.5;
        gN = groundN(turfy ? ug : g / 4.2, turfy ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0), 2.3);
        gN = normalize(mix(gN, vec3((big - 0.5) * 0.3, 1.0, (mid - 0.5) * 0.35), cover * 0.85));`,
      earth: `
        vec2 g = vWorldPosN.xz;
        float mid = fbmN(vec3(g * 0.4, 9.1));
        vec3 soil = texture2D(uEarth, g / 3.4).rgb / vec3(0.418, 0.309, 0.18);
        vec3 c = diffuseColor.rgb * soil * (0.78 + 0.4 * mid);
        c = snowed(c, uSnow * smoothstep(0.42, 0.62, mid));
        diffuseColor.rgb = mix(diffuseColor.rgb, c, uReady);
        gN = groundN(g / 3.4, vec3(0.0, 1.0, 0.0), 3.2);`,
      slabs: `
        vec2 g = vWorldPosN.xz;
        float mid = fbmN(vec3(g * 0.3, 2.6));
        vec3 stone = texture2D(uSlab, g / 4.6).rgb / vec3(0.282, 0.254, 0.209);
        vec3 c = diffuseColor.rgb * stone * (0.74 + 0.5 * mid);
        c = snowed(c, uSnow * smoothstep(0.50, 0.70, mid) * 0.8);
        diffuseColor.rgb = mix(diffuseColor.rgb, c, uReady);
        gN = groundN(g / 4.6, vec3(0.0, 0.0, 1.0), 4.6);
        // worn faces catch the low sun
        gRough = 0.62 + 0.3 * mid;`,
    }[kind === "turf" ? "lawn" : kind];
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${NOISE.replace("varying vec3 vWorldPosN;", "")}\n${GROUND_COMMON}\nuniform sampler2D uGrass; uniform sampler2D uEarth; uniform sampler2D uSlab; vec3 gN; float gRough = 1.0;${lawn ? " varying float vLawn;" : ""}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n{${paint}\n}`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = min(roughnessFactor, gRough);")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nif (uReady > 0.5) normal = normalize(normal + (viewMatrix * vec4(gN - vec3(0.0, 1.0, 0.0), 0.0)).xyz);");
  };
  mat.customProgramCacheKey = () => `ground-${kind}`;
  return mat;
}

export function weathered(params: MeshStandardMaterialParameters, opts?: WeatherOpts) {
  return weather(new MeshStandardMaterial(params), opts);
}
