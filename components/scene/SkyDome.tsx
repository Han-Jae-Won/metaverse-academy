"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BackSide, BufferAttribute, Color, ShaderMaterial, SphereGeometry, Vector3, type Mesh } from "three";
import { useGraphics } from "@/lib/graphics";

const R = 260;

type Props = { horizon: string; zenith: string; sun: [number, number, number]; sunColor: string; night?: boolean };

/**
 * Sky, drifting cloud, haze round the sun and layers of far hills, all painted on a dome.
 * The horizon matches the fog exactly (fog is not tone mapped, so neither is this), so the far lawn and the
 * feet of the hills melt into it. The hills are only a picture: they never get nearer.
 */
export function SkyDome(props: Props) {
  const webgpu = useGraphics((s) => s.activeBackend) === "webgpu";
  return webgpu ? <PlainDome {...props} /> : <PaintedDome {...props} />;
}

function useFollow() {
  // the world is far bigger than the dome, so it travels with the camera
  const dome = useRef<Mesh>(null);
  useFrame(({ camera }) => dome.current?.position.set(camera.position.x, 0, camera.position.z));
  return dome;
}

function PaintedDome({ horizon, zenith, sun, sunColor, night = false }: Props) {
  const dome = useFollow();
  const mat = useMemo(() => {
    const lo = new Color(horizon);
    return new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      fog: false,
      toneMapped: false,
      uniforms: {
        uLo: { value: lo },
        uHi: { value: new Color(zenith) },
        uSun: { value: new Vector3(...sun).normalize() },
        uSunColor: { value: new Color(sunColor) },
        uHill: { value: lo.clone().multiplyScalar(night ? 0.45 : 0.34).lerp(new Color(night ? "#070b16" : "#3f5240"), 0.75) },
        uGlow: { value: night ? 0.12 : 1 },
        uTime: { value: 0 },
      },
      vertexShader: "varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: /* glsl */ `
        varying vec3 vDir;
        uniform vec3 uLo, uHi, uSun, uSunColor, uHill; uniform float uGlow, uTime;
        float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
        float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * vn(p); p = p * 2.07 + 17.3; a *= 0.5; } return v; }
        // height of a ridge, going round the circle without a seam
        float ridge(vec2 d, float s, float k){ float n = fbm(d * s + k); float r = 1.0 - abs(2.0 * vn(d * s * 0.8 + k * 1.7) - 1.0); return n * 0.55 + r * r * 0.55; }
        void main(){
          vec3 d = normalize(vDir);
          float up = max(0.0, d.y);
          float s = max(0.0, dot(d, uSun));
          vec3 c = mix(uLo, uHi, min(1.0, pow(up * 1.7, 0.75)));
          // thin cloud, brighter towards the sun
          vec2 q = d.xz / (up + 0.16);
          float cl = fbm(q * 0.9 + vec2(uTime * 0.004, 0.0));
          cl = smoothstep(0.46, 0.80, cl + 0.10 * fbm(q * 4.0)) * smoothstep(0.03, 0.22, up);
          c = mix(c, mix(uLo, vec3(1.0), 0.75 * uGlow) * (0.92 + 0.15 * s), cl * 0.72);
          // glare round the sun
          c += uSunColor * uGlow * (0.22 * pow(s, 7.0) + 0.30 * pow(s, 60.0) + 1.2 * smoothstep(0.9993, 0.9998, s)) * smoothstep(-0.02, 0.05, d.y);
          // hills, far to near, each rising out of the mist
          vec2 a = normalize(d.xz);
          float h1 = 0.035 + 0.175 * pow(ridge(a, 2.1, 3.1), 1.9) + 0.010 * fbm(a * 34.0);
          float h2 = 0.016 + 0.125 * pow(ridge(a, 3.6, 8.4), 1.8) + 0.010 * fbm(a * 44.0);
          float h3 = 0.004 + 0.058 * ridge(a, 6.0, 15.2) + 0.012 * fbm(a * 70.0);
          float soft = 0.0016;
          float az = atan(a.y, a.x);
          // gullies running down the slopes, lit from the sun's side
          float gully = fbm(vec2(az * 22.0 + d.y * 30.0, d.y * 26.0));
          float light = 0.55 + 0.95 * gully;
          float m1 = smoothstep(h1 + soft, h1 - soft, d.y);
          float m2 = smoothstep(h2 + soft, h2 - soft, d.y);
          float m3 = smoothstep(h3 + soft, h3 - soft, d.y);
          c = mix(c, mix(uLo, uHill * light, 0.50 * smoothstep(-0.01, h1, d.y) + 0.04), m1);
          c = mix(c, mix(uLo, uHill * light, 0.68 * smoothstep(-0.01, h2 * 1.05, d.y) + 0.04), m2);
          c = mix(c, mix(uLo, uHill * light, 0.80 * smoothstep(0.0, h3 * 1.2, d.y)), m3);
          c += uSunColor * uGlow * 0.10 * pow(s, 5.0) * m1;
          // below the horizon is fog
          c = mix(uLo, c, smoothstep(-0.004, 0.012, d.y));
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    });
  }, [horizon, zenith, sun, sunColor, night]);
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame((_, dt) => void (mat.uniforms.uTime.value += Math.min(dt, 0.1)));
  return (
    <mesh ref={dome} material={mat} renderOrder={-10} frustumCulled={false} raycast={() => null}>
      <sphereGeometry args={[R, 48, 32]} />
    </mesh>
  );
}

/** Two-colour sky for the WebGPU renderer, which does not take GLSL. */
function PlainDome({ horizon, zenith }: Props) {
  const geo = useMemo(() => {
    const g = new SphereGeometry(R, 32, 24);
    const pos = g.getAttribute("position");
    const col = new Float32Array(pos.count * 3);
    const lo = new Color(horizon);
    const hi = new Color(zenith);
    const c = new Color();
    for (let i = 0; i < pos.count; i++) {
      const up = Math.max(0, pos.getY(i) / R);
      c.copy(lo).lerp(hi, Math.min(1, Math.pow(up * 1.7, 0.75))).toArray(col, i * 3);
    }
    g.setAttribute("color", new BufferAttribute(col, 3));
    return g;
  }, [horizon, zenith]);
  const dome = useFollow();
  return (
    <mesh ref={dome} geometry={geo} renderOrder={-10} frustumCulled={false} raycast={() => null}>
      <meshBasicMaterial vertexColors side={BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
