import { AdditiveBlending, Color, DoubleSide, MeshBasicMaterial, MeshStandardMaterial, Vector3, type MeshStandardMaterialParameters, type Texture, type WebGLProgramParametersWithUniforms } from "three";
import { isWebGPUActive } from "@/lib/graphics";
import { painted, ready, windTime, withWorldPos } from "./materials";

/** Where the submarine is and which way its lamps shine, and how bright they are. Set every frame by DeepSea. */
export const lamp = { at: { value: new Vector3() }, dir: { value: new Vector3(0, 0, -1) }, power: { value: 1 } };

// loaded with the first dive, not with the campus
let pictures: { water: Texture; detail: Texture; earth: Texture } | null = null;
const maps = () => (pictures ??= { water: painted("water"), detail: painted("detail"), earth: painted("earth", true, 2) });

/** How a thing moves in the water. `z` runs from the nose (0.5) to the tail (-0.5) on animals. */
export type Swim = "still" | "fish" | "ray" | "eel" | "sway" | "pulse";
const MOVE: Record<Swim, string> = {
  still: "",
  fish: "float back = 0.5 - transformed.z; transformed.x += sin(uFlow * uPace - back * 5.0 + phase) * 0.085 * back * back;",
  ray: "transformed.y += sin(uFlow * uPace - abs(transformed.x) * 3.0 + phase) * 0.42 * pow(abs(transformed.x), 1.35);",
  eel: "float back = 0.5 - transformed.z; transformed.x += sin(uFlow * uPace - back * 13.0 + phase) * 0.055 * smoothstep(0.05, 0.6, back);",
  // rooted: the further up, the further it goes with the swell
  sway: "float up = max(0.0, transformed.y) * uPace; transformed.x += (sin(uFlow * 0.8 + phase + up * 0.35) * 0.55 + sin(uFlow * 0.31 + phase * 0.4) * 0.5) * pow(up, 1.3) * 0.06; transformed.z += cos(uFlow * 0.62 + phase + up * 0.3) * pow(up, 1.3) * 0.03;",
  pulse: "float open = sin(uFlow * uPace + phase); transformed.xz *= 1.0 + 0.13 * open * smoothstep(-0.9, 0.2, transformed.y); transformed.y *= 1.0 - 0.08 * open;",
};

type Opts = { swim?: Swim; pace?: number; /** sand and rock picture for the floor */ bed?: boolean; caustics?: number;
  /** plants that sink away when they would stand between the camera and the submarine */ yield?: boolean };

/**
 * A lit material as it looks under water: red goes first and then all light with depth, nets of sunlight play over
 * whatever faces up, and the lamps of the submarine bring the true colours back.
 */
export function underwater(params: MeshStandardMaterialParameters = {}, { swim = "still", pace = 1, bed = false, caustics = 1, yield: gives = false }: Opts = {}) {
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.62, envMapIntensity: 0.6, ...params });
  if (isWebGPUActive()) return mat;
  mat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    const { water, detail, earth } = maps();
    Object.assign(shader.uniforms, { uWater: { value: water }, uFlow: windTime, uReady: ready, uLampAt: lamp.at, uLampDir: lamp.dir, uLamp: lamp.power, uPace: { value: pace } });
    if (bed) Object.assign(shader.uniforms, { uDetail: { value: detail }, uEarth: { value: earth } });
    if (swim !== "still" || gives)
      shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nuniform float uFlow; uniform float uPace; uniform vec3 uLampAt;").replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        {
          float phase = 0.0;
          #ifdef USE_INSTANCING
            phase = float(gl_InstanceID) * 1.7${swim === "sway" ? " * 0.0 + instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.27" : ""};
          #endif
          ${MOVE[swim]}
          ${
            gives
              ? `{
            // how far this plant stands from the line between the camera and the submarine
            vec2 root = (modelMatrix * instanceMatrix[3]).xz, eye = cameraPosition.xz, line = uLampAt.xz - eye;
            float along = clamp(dot(root - eye, line) / max(dot(line, line), 0.01), 0.0, 1.0);
            transformed *= smoothstep(1.3, 3.4, length(root - eye - line * along));
          }`
              : ""
          }
        }`,
      );
    withWorldPos(shader);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vWorldPosN; uniform sampler2D uWater; uniform float uFlow; uniform float uReady;
        uniform vec3 uLampAt; uniform vec3 uLampDir; uniform float uLamp;
        vec3 ownLight; float lampK;
        ${bed ? "uniform sampler2D uDetail; uniform sampler2D uEarth;" : ""}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        ownLight = max(diffuseColor.rgb - 1.0, 0.0);
        diffuseColor.rgb = min(diffuseColor.rgb, 1.0);
        ${
          bed
            ? `{
          vec2 g = vWorldPosN.xz;
          vec3 soil = texture2D(uEarth, g / 5.3).rgb / vec3(0.418, 0.309, 0.18);
          float cloud = texture2D(uDetail, g * 0.045).r;
          float fine = texture2D(uDetail, g * 0.5).b;
          // ripples in the sand, bending as they go
          float wave = sin(dot(g, vec2(1.9, 3.7)) + (cloud - 0.57) * 26.0);
          float flat_ = smoothstep(0.80, 0.97, normalize(cross(dFdx(vWorldPosN), dFdy(vWorldPosN))).y);
          diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.62 + fine * 0.75), soil * 0.35 + 0.65 + wave * 0.075, flat_) * (0.72 + cloud * 0.5), uReady);
        }`
            : ""
        }
        float deep = max(0.0, -vWorldPosN.y);
        {
          vec3 to = vWorldPosN - uLampAt;
          float away = length(to);
          float cone = smoothstep(0.70, 0.96, dot(to / max(away, 0.01), uLampDir));
          lampK = uLamp * cone * exp(-away * 0.055) * smoothstep(0.4, 2.0, away);
          float near = exp(-away * 0.16) * 0.55;
          vec3 left = exp(-deep * vec3(0.066, 0.026, 0.021)) * (1.0 - smoothstep(20.0, 42.0, deep) * 0.86);
          // what the water still lets through, and the lamps
          diffuseColor.rgb *= mix(left, vec3(1.0), max(lampK, near * uLamp));
        }`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += ownLight + diffuseColor.rgb * lampK * 0.75;
        {
          vec2 s = vWorldPosN.xz + vWorldPosN.y * vec2(0.35, 0.2);
          float a = texture2D(uWater, s * 0.085 + vec2(uFlow * 0.013, uFlow * 0.009)).b;
          float b = texture2D(uWater, vec2(-s.y, s.x) * 0.105 - vec2(uFlow * 0.012, uFlow * 0.004)).b;
          float net = smoothstep(0.10, 0.75, a * b * 2.4 + min(a, b));
          vec3 up = inverseTransformDirection(normal, viewMatrix);
          totalEmissiveRadiance += diffuseColor.rgb * net * ${caustics.toFixed(2)} * 1.5 * exp(-deep * 0.075) * smoothstep(0.0, 0.8, up.y) * uReady;
        }`,
      );
  };
  mat.customProgramCacheKey = () => `underwater-${swim}-${bed}-${caustics}-${gives}`;
  return mat;
}

/** The surface from below: a bright, moving ceiling that fades into the haze. */
export function ceilingMat() {
  const mat = new MeshBasicMaterial({ color: "#bdf0f2", transparent: true, opacity: 0.4, side: DoubleSide, depthWrite: false, blending: AdditiveBlending, fog: false });
  if (isWebGPUActive()) return mat;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uWater: { value: maps().water }, uFlow: windTime });
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAtW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAtW = (modelMatrix * vec4(position, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vAtW; uniform sampler2D uWater; uniform float uFlow;").replace(
      "#include <color_fragment>",
      `#include <color_fragment>
      {
        vec2 p = vAtW.xz;
        float a = texture2D(uWater, p * 0.05 + vec2(uFlow * 0.012, 0.0)).b;
        float b = texture2D(uWater, vec2(-p.y, p.x) * 0.071 - vec2(0.0, uFlow * 0.014)).b;
        float net = smoothstep(0.08, 0.8, a * b * 2.2 + min(a, b));
        float away = length(vAtW - cameraPosition);
        diffuseColor.a *= (0.22 + 1.5 * net) * exp(-away * 0.045);
      }`,
    );
  };
  mat.customProgramCacheKey = () => "dive-ceiling";
  return mat;
}

/** Shafts of sunlight. The geometry's vertex colour carries their fade. */
export const shaftMat = () => new MeshBasicMaterial({ color: "#8fdcdf", vertexColors: true, transparent: true, opacity: 0.075, side: DoubleSide, depthWrite: false, blending: AdditiveBlending, fog: false });

/** Colour of the water round you at a depth: turquoise, then blue, then night. */
const TONES: [number, Color][] = [
  [0, new Color("#2f97a6")],
  [10, new Color("#1a7390")],
  [20, new Color("#0f4c70")],
  [30, new Color("#07243f")],
  [44, new Color("#020a16")],
];
export function waterTone(depth: number, out: Color): Color {
  for (let i = 1; i < TONES.length; i++) {
    const [d1, b] = TONES[i];
    const [d0, a] = TONES[i - 1];
    if (depth <= d1 || i === TONES.length - 1) return out.copy(a).lerp(b, Math.max(0, Math.min(1, (depth - d0) / (d1 - d0))));
  }
  return out;
}
