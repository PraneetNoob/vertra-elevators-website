import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";

/** Planar reflections use the actual cabin, while GLB retains portable PBR mirrors. */
export function installCabinReflections(group: THREE.Group) {
  const mirrors: {
    original: THREE.Mesh;
    reflector: Reflector;
    visible: boolean;
  }[] = [];
  group.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || !object.userData.cabinMirror) return;
    const geometry = object.geometry;
    geometry.computeBoundingBox();
    const bounds = geometry.boundingBox!;
    const shape = geometry instanceof THREE.ShapeGeometry;
    const plane = shape
      ? geometry.clone()
      : new THREE.PlaneGeometry(
          bounds.max.x - bounds.min.x,
          bounds.max.y - bounds.min.y,
        );
    const reflector = new Reflector(plane, {
      textureWidth: 1536,
      textureHeight: 1536,
      clipBias: 0.002,
      color: 0xffffff,
      multisample: 2,
    });
    // Reflector's overlay colour is intended for tinted mirrors. Use an optical
    // silver coating instead, with a small absorption loss and no grey overlay.
    const material = reflector.material as THREE.ShaderMaterial;
    material.fragmentShader = material.fragmentShader.replace(
      "gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );",
      "gl_FragColor = vec4( base.rgb * 0.94, 1.0 );",
    );
    reflector.name = object.name + " reflection";
    reflector.position.copy(object.position);
    reflector.quaternion.copy(object.quaternion);
    reflector.scale.copy(object.scale);
    if (!shape) reflector.position.z += bounds.max.z + 0.0005;
    const reflect = reflector.onBeforeRender.bind(reflector);
    reflector.onBeforeRender = (renderer, scene, camera, ...rest) => {
      if (scene.overrideMaterial) return;
      const background = scene.background;
      try {
        scene.background =
          scene.userData.cabinReflectionEnvironment ?? background;
        reflect(renderer, scene, camera, ...rest);
      } finally {
        scene.background = background;
      }
    };
    mirrors.push({ original: object, reflector, visible: object.visible });
  });
  for (const { original, reflector } of mirrors) {
    original.visible = false;
    original.parent!.add(reflector);
  }
  return {
    forExport(exporting: boolean) {
      for (const { original, reflector, visible } of mirrors) {
        original.visible = exporting && visible;
        reflector.visible = !exporting && visible;
      }
    },
    dispose() {
      for (const { original, reflector, visible } of mirrors) {
        original.visible = visible;
        reflector.removeFromParent();
        reflector.geometry.dispose();
        reflector.dispose();
      }
    },
  };
}
