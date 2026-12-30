"use client";

import { EffectComposer, N8AO, Bloom, SMAA, Vignette, HueSaturation, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";

/** High-quality post effects. Loaded only when high quality is on, so phones never download them. */
export default function Effects() {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <N8AO aoRadius={2.2} distanceFalloff={1} intensity={2.4} quality="medium" halfRes />
      <Bloom luminanceThreshold={1} intensity={0.25} mipmapBlur />
      {/* the composer switches the renderer's own tone mapping off */}
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <HueSaturation saturation={0.04} />
      <Vignette offset={0.3} darkness={0.38} />
      <SMAA />
    </EffectComposer>
  );
}
