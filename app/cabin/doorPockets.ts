import * as THREE from "three";
import type { CabinConfig } from "../../domain/cabin";

/** Show sliding leaves only within their aperture as they retract into pockets.
 * Portable exports retain complete, animated door geometry. */
export function installDoorPockets(group: THREE.Group, config: CabinConfig) {
  const entries: {
    mesh: THREE.Mesh;
    original: THREE.Material | THREE.Material[];
    clipped: THREE.Material | THREE.Material[];
  }[] = [];
  const owned = new Set<THREE.Material>();
  const caches = new Map<number, Map<THREE.Material, THREE.Material>>();
  const width = Math.max(0.42, config.width / 1000 - 0.105);
  group.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    let ancestor: THREE.Object3D | null = node;
    let half = 0;
    while (ancestor && ancestor !== group) {
      if (/^Sliding gate (left|right) leaf$/.test(ancestor.name)) {
        half = width / 2;
        break;
      }
      if (/^Landing sliding (left|right)$/.test(ancestor.name)) {
        half = (width + 0.018) / 2;
        break;
      }
      ancestor = ancestor.parent;
    }
    if (!half) return;
    const cache = caches.get(half) ?? new Map<THREE.Material, THREE.Material>();
    caches.set(half, cache);
    const clone = (material: THREE.Material) => {
      let clipped = cache.get(material);
      if (!clipped) {
        clipped = material.clone();
        clipped.clippingPlanes = [
          new THREE.Plane(new THREE.Vector3(1, 0, 0), half),
          new THREE.Plane(new THREE.Vector3(-1, 0, 0), half),
        ];
        clipped.clipShadows = true;
        cache.set(material, clipped);
        owned.add(clipped);
      }
      return clipped;
    };
    const original = node.material;
    const clipped = Array.isArray(original)
      ? original.map(clone)
      : clone(original);
    entries.push({ mesh: node, original, clipped });
    node.material = clipped;
  });
  return {
    forExport(exporting: boolean) {
      for (const e of entries)
        e.mesh.material = exporting ? e.original : e.clipped;
    },
    dispose() {
      for (const e of entries) e.mesh.material = e.original;
      owned.forEach((m) => m.dispose());
    },
  };
}

export function withinDoorPocket(hit: THREE.Intersection) {
  const material = (hit.object as THREE.Mesh).material;
  const materials = Array.isArray(material) ? material : [material];
  return materials.every(
    (m) =>
      !m?.clippingPlanes?.some(
        (plane) => plane.distanceToPoint(hit.point) < -0.0001,
      ),
  );
}
