"use client";

import { EffectComposer, N8AO, Bloom, SMAA, Vignette, HueSaturation } from "@react-three/postprocessing";

/** High-quality post effects. Loaded only when high quality is on, so phones never download them. */
export default function Effects() {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <N8AO aoRadius={2.2} distanceFalloff={1} intensity={2.4} quality="medium" halfRes />
      <Bloom luminanceThreshold={1} intensity={0.25} mipmapBlur />
      <HueSaturation saturation={-0.06} />
      <Vignette offset={0.3} darkness={0.45} />
      <SMAA />
    </EffectComposer>
  );
}
