import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";

/**
 * PostProcessing — cinematic post-processing pipeline.
 *
 * Effects:
 *   • Bloom  — makes emissive lights (headlight, tail light) glow
 *   • Vignette — darkens edges for cinematic framing
 *
 * Performance: all effects are GPU-only via the postprocessing library,
 * zero React re-renders.
 */
export default function PostProcessing() {
  return (
    <EffectComposer>
      <Bloom
        intensity={0.5}
        luminanceThreshold={0.75}
        luminanceSmoothing={0.9}
        mipmapBlur
      />
      <Vignette
        offset={0.3}
        darkness={0.55}
        blendFunction={BlendFunction.NORMAL}
      />
    </EffectComposer>
  );
}
