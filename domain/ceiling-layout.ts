export type CeilingBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};
export function ceilingLayout(
  bounds: CeilingBounds,
  width: number,
  depth: number,
  fit: "fill" | "proportional" = "fill",
) {
  if (
    ![bounds.x, bounds.y, bounds.width, bounds.height, width, depth].every(
      Number.isFinite,
    ) ||
    bounds.width <= 0 ||
    bounds.height <= 0 ||
    width <= 0 ||
    depth <= 0
  )
    throw new Error("Invalid ceiling panel dimensions");
  const border = Math.min(0.012, Math.min(width, depth) * 0.025);
  let scaleX = (width - 2 * border) / bounds.width,
    scaleY = (depth - 2 * border) / bounds.height;
  if (fit === "proportional") scaleX = scaleY = Math.min(scaleX, scaleY);
  return {
    border,
    scaleX,
    scaleY,
    centerX: bounds.x + bounds.width / 2,
    centerY: bounds.y + bounds.height / 2,
  };
}
