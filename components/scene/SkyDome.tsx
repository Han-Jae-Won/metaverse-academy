"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BackSide, BufferAttribute, Color, DataTexture, DataUtils, HalfFloatType, LinearFilter, RGBAFormat, RepeatWrapping, ShaderMaterial, SphereGeometry, Vector3, type Mesh } from "three";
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

/** Outline of the hills all the way round, far to near in r, g and b. Worked out once here instead of at every pixel of the sky. */
let outline: DataTexture | null = null;
function ridges() {
  if (outline) return outline;
  const fract = (v: number) => v - Math.floor(v);
  const hash = (x: number, y: number) => {
    let [a, b] = [fract(x * 123.34), fract(y * 456.21)];
    const d = a * (a + 45.32) + b * (b + 45.32);
    a += d;
    b += d;
    return fract(a * b);
  };
  const ease = (t: number) => t * t * (3 - 2 * t);
  const noise = (x: number, y: number) => {
    const [i, j] = [Math.floor(x), Math.floor(y)];
    const [u, v] = [ease(x - i), ease(y - j)];
    return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
  };
  const fbm = (x: number, y: number) => {
    let sum = 0;
    for (let i = 0, a = 0.5; i < 5; i++, a /= 2) {
      sum += a * noise(x, y);
      x = x * 2.07 + 17.3;
      y = y * 2.07 + 17.3;
    }
    return sum;
  };
  const ridge = (x: number, y: number, s: number, k: number) => {
    const r = 1 - Math.abs(2 * noise(x * s * 0.8 + k * 1.7, y * s * 0.8 + k * 1.7) - 1);
    return fbm(x * s + k, y * s + k) * 0.55 + r * r * 0.55;
  };
  const N = 4096;
  const px = new Uint16Array(N * 4);
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) / N - 0.5) * Math.PI * 2;
    const [x, y] = [Math.cos(a), Math.sin(a)];
    px[i * 4] = DataUtils.toHalfFloat(0.035 + 0.175 * Math.pow(ridge(x, y, 2.1, 3.1), 1.9) + 0.01 * fbm(x * 34, y * 34));
    px[i * 4 + 1] = DataUtils.toHalfFloat(0.016 + 0.125 * Math.pow(ridge(x, y, 3.6, 8.4), 1.8) + 0.01 * fbm(x * 44, y * 44));
    px[i * 4 + 2] = DataUtils.toHalfFloat(0.004 + 0.058 * ridge(x, y, 6, 15.2) + 0.012 * fbm(x * 70, y * 70));
  }
  outline = new DataTexture(px, N, 1, RGBAFormat, HalfFloatType);
  outline.wrapS = RepeatWrapping;
  outline.minFilter = outline.magFilter = LinearFilter;
  outline.needsUpdate = true;
  return outline;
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
        uRidge: { value: ridges() },
      },
      vertexShader: "varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: /* glsl */ `
        varying vec3 vDir;
        uniform vec3 uLo, uHi, uSun, uSunColor, uHill; uniform float uGlow, uTime; uniform sampler2D uRidge;
        float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
        float fbm(vec2 p, int n){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { if (i >= n) break; v += a * vn(p); p = p * 2.07 + 17.3; a *= 0.5; } return v; }
        void main(){
          vec3 d = normalize(vDir);
          float up = max(0.0, d.y);
          float s = max(0.0, dot(d, uSun));
          vec3 c = mix(uLo, uHi, min(1.0, pow(up * 1.7, 0.75)));
          // thin cloud, brighter towards the sun
          vec2 q = d.xz / (up + 0.16);
          if (up > 0.03) {
            float cl = fbm(q * 0.9 + vec2(uTime * 0.004, 0.0), 5);
            cl = smoothstep(0.46, 0.80, cl + 0.10 * fbm(q * 4.0, 2)) * smoothstep(0.03, 0.22, up);
            c = mix(c, mix(uLo, vec3(1.0), 0.75 * uGlow) * (0.92 + 0.15 * s), cl * 0.72);
          }
          // glare round the sun
          c += uSunColor * uGlow * (0.22 * pow(s, 7.0) + 0.30 * pow(s, 60.0) + 1.2 * smoothstep(0.9993, 0.9998, s)) * smoothstep(-0.02, 0.05, d.y);
          // hills, far to near, each rising out of the mist
          if (d.y < 0.26) {
            float az = atan(d.z, d.x);
            vec3 h = texture2D(uRidge, vec2(az / 6.2831853 + 0.5, 0.5)).rgb;
            float h1 = h.r, h2 = h.g, h3 = h.b;
            float soft = 0.0016;
            // gullies running down the slopes, lit from the sun's side
            float gully = fbm(vec2(az * 22.0 + d.y * 30.0, d.y * 26.0), 4);
            float light = 0.55 + 0.95 * gully;
            float m1 = smoothstep(h1 + soft, h1 - soft, d.y);
            float m2 = smoothstep(h2 + soft, h2 - soft, d.y);
            float m3 = smoothstep(h3 + soft, h3 - soft, d.y);
            c = mix(c, mix(uLo, uHill * light, 0.50 * smoothstep(-0.01, h1, d.y) + 0.04), m1);
            c = mix(c, mix(uLo, uHill * light, 0.68 * smoothstep(-0.01, h2 * 1.05, d.y) + 0.04), m2);
            c = mix(c, mix(uLo, uHill * light, 0.80 * smoothstep(0.0, h3 * 1.2, d.y)), m3);
            c += uSunColor * uGlow * 0.10 * pow(s, 5.0) * m1;
          }
          // below the horizon is fog
          c = mix(uLo, c, smoothstep(-0.004, 0.012, d.y));
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    });
  }, [horizon, zenith, sun, sunColor, night]);
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame((_, dt) => void (mat.uniforms.uTime.value += Math.min(dt, 0.1)));
  // drawn after everything solid, so only the sky you can see is worked out
  return (
    <mesh ref={dome} material={mat} renderOrder={3} frustumCulled={false} raycast={() => null}>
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
