import * as THREE from "three";

export type ScannedSurface = {
  color: THREE.Texture;
  roughness: THREE.Texture;
  normal: THREE.Texture;
};
export type CabinMaterialAssets = Record<
  "walnut" | "oak" | "marble" | "granite",
  ScannedSurface
>;
let pending: Promise<CabinMaterialAssets> | undefined;

/** Cached source images; each model owns and disposes its own texture instances. */
export function loadCabinMaterialAssets() {
  if (!pending) {
    const loader = new THREE.TextureLoader();
    pending = Promise.all(
      (["walnut", "oak", "marble", "granite"] as const).map(async (id) => {
        const [color, roughness, normal] = await Promise.all(
          ["color", "roughness", "normal"].map((channel) =>
            loader.loadAsync(`/materials/${id}-${channel}.jpg`),
          ),
        );
        color.colorSpace = THREE.SRGBColorSpace;
        return [id, { color, roughness, normal }] as const;
      }),
    )
      .then((entries) => Object.fromEntries(entries) as CabinMaterialAssets)
      .catch((error) => {
        pending = undefined;
        throw error;
      });
  }
  return pending;
}
