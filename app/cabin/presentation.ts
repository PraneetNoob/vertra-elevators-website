import type { Object3D } from "three";

/** Retracted doors leave the front showcase frame; the editable model stays intact. */
export function showRetractedDoors(
  group: Object3D,
  gateRetracted: boolean,
  landingRetracted: boolean,
) {
  group.traverse((o) => {
    if (
      /^Sliding gate (left|right) leaf$/.test(o.name) ||
      / hinged leaf \d+$/.test(o.name)
    )
      o.visible = !gateRetracted;
    if (
      /^(Landing sliding (left|right)|Landing swing door hinge)$/.test(o.name)
    )
      o.visible = !landingRetracted;
  });
}
