// Sahneyi tek kenar yumuşatmalı hedefe çizer, parlamayı küçük boyda hesaplar, ikisini ekrana yazarken birleştirir.
// EffectComposer parlamayı çok örnekli hedefe geri yazıp ikinci kez çözdürüyordu; tümleşik kartta karenin dörtte biri oydu.
import * as THREE from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { OutputShader } from 'three/addons/shaders/OutputShader.js';

export function postKur(cizer, sahne, kamera, { guc = .32, yari = .35, esik = 1, ornek = 4 } = {}) {
  const hedef = new THREE.WebGLRenderTarget(4, 4, { format: THREE.RGBFormat, type: THREE.UnsignedInt101111Type, samples: ornek, stencilBuffer: false, resolveDepthBuffer: false });
  const p = new UnrealBloomPass(new THREE.Vector2(8, 8), guc, yari, esik), dortgen = new FullScreenQuad();
  const son = new THREE.RawShaderMaterial({
    uniforms: { tDiffuse: { value: hedef.texture }, tParlama: { value: p.renderTargetsHorizontal[0].texture }, toneMappingExposure: { value: 1 } }, defines: { SRGB_TRANSFER: '', ACES_FILMIC_TONE_MAPPING: '' }, depthTest: false, depthWrite: false,
    vertexShader: OutputShader.vertexShader, fragmentShader: OutputShader.fragmentShader.replace('uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse, tParlama;').replace('texture2D( tDiffuse, vUv );', 'vec4( texture2D( tDiffuse, vUv ).rgb + texture2D( tParlama, vUv ).rgb, 1.0 );'),
  });
  const gec = (mal, nereye) => { dortgen.material = mal; cizer.setRenderTarget(nereye); dortgen.render(cizer); };
  return {
    boyut(g, y) { hedef.setSize(Math.round(g), Math.round(y)); p.setSize(g / 2, y / 2); },
    ciz() {
      cizer.setRenderTarget(hedef); cizer.render(sahne, kamera);
      p.highPassUniforms.tDiffuse.value = hedef.texture; p.highPassUniforms.luminosityThreshold.value = p.threshold; gec(p.materialHighPassFilter, p.renderTargetBright);
      let giris = p.renderTargetBright;
      for (let i = 0; i < p.nMips; i++) {
        const m = p.separableBlurMaterials[i], u = m.uniforms;
        u.colorTexture.value = giris.texture; u.direction.value = UnrealBloomPass.BlurDirectionX; gec(m, p.renderTargetsHorizontal[i]);
        u.colorTexture.value = p.renderTargetsHorizontal[i].texture; u.direction.value = UnrealBloomPass.BlurDirectionY; gec(m, giris = p.renderTargetsVertical[i]);
      }
      const b = p.compositeMaterial.uniforms; b.bloomStrength.value = p.strength; b.bloomRadius.value = p.radius; b.bloomTintColors.value = p.bloomTintColors; gec(p.compositeMaterial, p.renderTargetsHorizontal[0]);
      son.uniforms.toneMappingExposure.value = cizer.toneMappingExposure; gec(son, null);
    },
  };
}
