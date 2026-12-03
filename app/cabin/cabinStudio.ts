import * as THREE from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import type { CabinConfig } from "../../domain/cabin";

let hdr: Promise<THREE.DataTexture> | undefined;
export function loadCabinStudioEnvironment() {
  return (hdr ??= new HDRLoader()
    .loadAsync("/materials/studio.hdr")
    .catch((error) => {
      hdr = undefined;
      throw error;
    }));
}

/** The interactive viewer and every recorded preset share this lighting pipeline. */
export function createCabinStudio(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  source: THREE.DataTexture,
  backgroundColor = "#e6e3dd",
) {
  RectAreaLightUniformsLib.init();
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  source.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromEquirectangular(source);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.65;
  scene.userData.cabinReflectionEnvironment = source;
  scene.background = backgroundColor === "#0a0a0a" ? null : new THREE.Color(backgroundColor);
  scene.fog = new THREE.Fog(backgroundColor, 8, 20);
  const lights = new THREE.Group();
  const key = new THREE.DirectionalLight(0xfff5e7, 1.9);
  key.position.set(-3, 4.5, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 4, bottom: -3 });
  key.shadow.bias = -0.00012;
  key.shadow.normalBias = 0.012;
  key.shadow.radius = 16;
  key.shadow.blurSamples = 8;
  lights.add(key, new THREE.HemisphereLight(0xe9f0ff, 0x6f675d, 0.16));
  const doorway = new THREE.RectAreaLight(0xfffaf2, 3.5, 2.2, 3);
  doorway.position.set(-0.8, 1.7, 3.5);
  doorway.lookAt(0, 1.1, -1);
  lights.add(doorway);
  const ceiling = new THREE.RectAreaLight(0xfff0d6, 4, 0.7, 0.65);
  lights.add(ceiling);
  scene.add(lights);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    backgroundColor === "#0a0a0a" ? new THREE.ShadowMaterial({opacity:0.2}) : new THREE.MeshStandardMaterial({ color: backgroundColor, roughness: 0.82 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.069;
  ground.receiveShadow = true;
  scene.add(ground);
  const target = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    samples: 4,
  });
  const composer = new EffectComposer(renderer, target);
  const base = new RenderPass(scene, camera);
  const ao = new GTAOPass(scene, camera, 1, 1);
  const renderAo = ao.render.bind(ao);
  ao.render = (renderer, ...args) => {
    // The normals pass needs no light/shadow refresh. Keep the main render's
    // shadow map instead of rendering and blurring it a second time per frame.
    const update = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    try {
      renderAo(renderer, ...args);
    } finally {
      renderer.shadowMap.autoUpdate = update;
    }
  };
  ao.blendIntensity = 0.65;
  ao.updateGtaoMaterial({
    radius: 0.1,
    thickness: 0.02,
    distanceExponent: 2,
    distanceFallOff: 0.8,
    samples: 8,
  });
  const output = new OutputPass();
  composer.addPass(base);
  if (window.innerWidth >= 768) composer.addPass(ao);
  composer.addPass(output);
  return {
    configure(config: CabinConfig) {
      const w = config.width / 1000,
        d = config.depth / 1000,
        h = config.height / 1000;
      ceiling.width = w * 0.72;
      ceiling.height = d * 0.68;
      ceiling.position.set(0, h - 0.055, 0);
      ceiling.lookAt(0, 0, 0);
      ceiling.color.set(
        config.lightingTemperature === "cool"
          ? "#e3eeff"
          : config.lightingTemperature === "neutral"
            ? "#fffaf1"
            : "#ffe9c6",
      );
    },
    resize(width: number, height: number) {
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(width, height);
    },
    render(moving=false) {
      ao.enabled=!moving;
      composer.render();
    },
    dispose() {
      base.dispose();
      ao.dispose();
      ao.gtaoMaterial.dispose();
      ao.blendMaterial.dispose();
      output.dispose();
      composer.dispose();
      scene.remove(lights, ground);
      scene.environment = null;
      delete scene.userData.cabinReflectionEnvironment;
      ground.geometry.dispose();
      ground.material.dispose();
      key.shadow.dispose();
      environment.dispose();
      pmrem.dispose();
    },
  };
}
