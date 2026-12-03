import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { ceilingLayout, type CeilingBounds } from "../../domain/ceiling-layout";

// Cache a small number of CPU-only templates. Each cabin owns and disposes its
// transformed clones, so changing finishes never leaks GPU buffers.
const templates = new Map<
  string,
  { path: string; geometry: THREE.BufferGeometry }
>();
export function ceilingGeometry(
  id: string,
  kind: "apertures" | "outline",
  path: string,
  bounds: CeilingBounds,
  width: number,
  depth: number,
  fit: "fill" | "proportional",
) {
  const key = `${id}:${kind}`;
  const entry = templates.get(key);
  let template = entry?.path === path ? entry.geometry : undefined;
  if (entry && !template) {
    entry.geometry.dispose();
    templates.delete(key);
  }
  if (!template) {
    const data = new SVGLoader().parse(
      `<svg xmlns="http://www.w3.org/2000/svg"><path fill="#fff" fill-rule="evenodd" d="${path}"/></svg>`,
    );
    if (kind === "apertures") {
      const shapes = data.paths.flatMap((p) => SVGLoader.createShapes(p));
      template = new THREE.ShapeGeometry(shapes, 32);
    } else {
      // Engraved boundaries remain curves/lines, rather than overlapping
      // filled faces. This retains tiny open details without covering lights.
      const vertices: number[] = [];
      for (const shape of data.paths)
        for (const subpath of shape.subPaths) {
          const points = subpath.getPoints(24);
          if (points.length < 2) continue;
          if (!points[0].equals(points.at(-1)!)) points.push(points[0]);
          for (let i = 1; i < points.length; i++)
            vertices.push(
              points[i - 1].x,
              points[i - 1].y,
              0,
              points[i].x,
              points[i].y,
              0,
            );
        }
      template = new THREE.BufferGeometry();
      template.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(vertices, 3),
      );
    }
    templates.set(key, { path, geometry: template });
    if (templates.size > 6) {
      const oldest = templates.keys().next().value!;
      templates.get(oldest)!.geometry.dispose();
      templates.delete(oldest);
    }
  } else {
    templates.delete(key);
    templates.set(key, { path, geometry: template });
  }
  const placement = ceilingLayout(bounds, width, depth, fit);
  const geometry = template.clone();
  geometry.translate(-placement.centerX, -placement.centerY, 0);
  geometry.scale(placement.scaleX, placement.scaleY, 1);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}
