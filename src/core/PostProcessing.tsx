import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { SSAOPass } from "three/examples/jsm/postprocessing/SSAOPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { VignetteShader } from "three/examples/jsm/shaders/VignetteShader.js";

export default function PostProcessing({ pixelRatio = 1.2 }: { pixelRatio?: number }) {
  const { gl, scene, camera, size } = useThree();
  const composer = useMemo(() => {
    const fx = new EffectComposer(gl);
    fx.addPass(new RenderPass(scene, camera));
    const ao = new SSAOPass(scene, camera, size.width, size.height);
    ao.kernelRadius = 7;
    ao.minDistance = .002;
    ao.maxDistance = .12;
    fx.addPass(ao);
    fx.addPass(new UnrealBloomPass(new THREE.Vector2(size.width, size.height), .12, .42, .92));
    const vignette = new ShaderPass(VignetteShader);
    vignette.uniforms.darkness.value = .3;
    vignette.uniforms.offset.value = 1.12;
    fx.addPass(vignette);
    fx.addPass(new OutputPass());
    return fx;
  }, [gl, scene, camera]);

  useEffect(() => {
    if (size.width <= 0 || size.height <= 0) return;
    composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatio));
    composer.setSize(size.width, size.height);
  }, [composer, pixelRatio, size.width, size.height]);
  useEffect(() => () => composer.dispose(), [composer]);
  useFrame((_, delta) => composer.render(delta), 1);
  return null;
}
