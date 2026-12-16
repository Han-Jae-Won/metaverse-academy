import { Color, MeshStandardMaterial, type MeshStandardMaterialParameters } from "three";
import { isWebGPUActive } from "@/lib/graphics";

/**
 * Procedural surface detail without textures or UVs: a world-space noise
 * that darkens and tints the base colour, so flat-coloured stone, grass and
 * roads get patches, streaks and wear like real surfaces seen from afar.
 */
const NOISE = /* glsl */ `
varying vec3 vWorldPosN;
float hashN(vec3 p){ p = fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noiseN(vec3 x){
  vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hashN(i+vec3(0,0,0)),hashN(i+vec3(1,0,0)),f.x),mix(hashN(i+vec3(0,1,0)),hashN(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hashN(i+vec3(0,0,1)),hashN(i+vec3(1,0,1)),f.x),mix(hashN(i+vec3(0,1,1)),hashN(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float fbmN(vec3 p){ float v=0.0; float a=0.5; for(int i=0;i<4;i++){ v+=a*noiseN(p); p*=2.03; a*=0.5; } return v; }
`;

export type WeatherOpts = {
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
  const { scale = 2, strength = 0.22, tint = "#5b4a3a", grime = 0 } = opts;
  const tintC = new Color(tint);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWScale = { value: 1 / scale };
    shader.uniforms.uWStrength = { value: strength };
    shader.uniforms.uWTint = { value: tintC };
    shader.uniforms.uWGrime = { value: grime };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorldPosN;")
      .replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
        vec4 wpN = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wpN = instanceMatrix * wpN;
        #endif
        vWorldPosN = (modelMatrix * wpN).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\n${NOISE}\nuniform float uWScale; uniform float uWStrength; uniform vec3 uWTint; uniform float uWGrime;`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          float n = fbmN(vWorldPosN * uWScale);
          float fine = noiseN(vWorldPosN * uWScale * 9.0);
          float k = (n - 0.5) * 2.0 * uWStrength + (fine - 0.5) * uWStrength * 0.5;
          diffuseColor.rgb *= 1.0 + k;
          diffuseColor.rgb = mix(diffuseColor.rgb, uWTint * (0.6 + n * 0.4), clamp(-k, 0.0, 1.0) * 0.6);
          float g = uWGrime * (1.0 - smoothstep(0.0, 2.5, vWorldPosN.y));
          diffuseColor.rgb *= 1.0 - g * 0.35;
        }`,
      );
  };
  // make the program cache key unique per option set
  mat.customProgramCacheKey = () => `weather-${scale}-${strength}-${tint}-${grime}`;
  return mat;
}

export function weathered(params: MeshStandardMaterialParameters, opts?: WeatherOpts) {
  return weather(new MeshStandardMaterial(params), opts);
}
