import { DoubleSide, MeshStandardMaterial, type MeshStandardMaterialParameters } from "three";
import { isWebGPUActive } from "@/lib/graphics";
import { SEE_THROUGH, painted, walkerAt } from "./materials";

/** Seconds, for everything that sways. Set once a frame by <Wind>. */
export const windTime = { value: 0 };

let leafTex: ReturnType<typeof painted> | undefined;

/**
 * Leaf cards cut out of public/textures/leaves.webp. The normals describe the round crown, not the flat
 * card, so both sides are lit alike. Leaves right in front of the walker's back thin out, so a low camera
 * can pass behind a tree.
 */
export function foliage(opts: { sway?: number; fade?: [number, number]; params?: MeshStandardMaterialParameters } = {}) {
  const { sway = 0.035, fade, params } = opts;
  leafTex ??= painted("leaves", true);
  const mat = new MeshStandardMaterial({ map: leafTex, vertexColors: true, alphaTest: 0.42, side: DoubleSide, roughness: 0.82, envMapIntensity: 0.7, ...params });
  if (isWebGPUActive()) return mat;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWind = windTime;
    shader.uniforms.uWalker = walkerAt;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uWind;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
        {
          vec3 at = instanceMatrix[3].xyz;
          float up = ${fade ? "uv.y > 0.25 ? 1.0 : 0.0" : "max(0.0, position.y - 1.0)"};
          float gust = sin(uWind * 0.7 + at.x * 0.12 + at.z * 0.09) * 0.6 + 0.6;
          transformed.x += sin(uWind * 1.9 + at.x + position.y * 1.7 + position.z) * ${sway.toFixed(3)} * up * gust;
          transformed.z += cos(uWind * 1.6 + at.z + position.x * 1.9) * ${(sway * 0.7).toFixed(3)} * up * gust;
          ${fade ? `float far = distance((modelMatrix * vec4(at, 1.0)).xyz, cameraPosition);\n          transformed *= 1.0 - smoothstep(${fade[0].toFixed(1)}, ${fade[1].toFixed(1)}, far);` : ""}
        }
        #endif`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uWalker;")
      // the picture only gives light and shade; the hue is the tree's own, so blossom can be pink
      .replace("#include <map_fragment>", "#include <map_fragment>\n{ vec3 t = diffuseColor.rgb; diffuseColor.rgb = mix(t, vec3(dot(t, vec3(0.3, 0.6, 0.1))), 0.75) * 1.25; }")
      .replace(
        "#include <alphatest_fragment>",
        `{
          float dist = length(vViewPosition);
          // small pictures of leaves lose their coverage, so far trees would go bald
          diffuseColor.a *= 1.0 + clamp((dist - 12.0) * 0.02, 0.0, 0.9);
          if (1.0 - smoothstep(2.0, 4.5, dist) > fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;
        }
        ${fade ? "" : SEE_THROUGH}
        #include <alphatest_fragment>`,
      )
      .replace("#include <normal_fragment_begin>", "float faceDirection = gl_FrontFacing ? 1.0 : -1.0;\nvec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;")
      // sun coming through the leaves from behind
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS > 0\n{ float through = pow(max(0.0, dot(normalize(vViewPosition), -directionalLights[0].direction)), 2.0); reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.0, 1.05, 0.55) * directionalLights[0].color * (0.05 + 0.16 * through); }\n#endif");
  };
  mat.customProgramCacheKey = () => `foliage-${sway}-${fade?.join() ?? ""}`;
  return mat;
}

/** For crowns and shrubs that are not instanced trees: colours come from the geometry. */
export const boughMat = foliage();
