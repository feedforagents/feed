export function canUseCanvas2d(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  try {
    const probe = document.createElement("canvas");
    return Boolean(probe.getContext?.("2d"));
  } catch {
    return false;
  }
}

export function buildSvgAreaPaths(
  coords: readonly { readonly x: number; readonly y: number }[],
  height: number,
): { readonly linePath: string; readonly areaPath: string } {
  // A single non-finite coordinate renders as "NaN"/"Infinity" in the
  // path data, which invalidates the whole SVG path; drop such points.
  const finite = coords.filter((pt) => Number.isFinite(pt.x) && Number.isFinite(pt.y));
  const linePath = finite.map((pt, index) => `${index === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ");
  const first = finite[0];
  const last = finite[finite.length - 1];
  const areaPath =
    first && last && Number.isFinite(height) ? `${linePath} L${last.x.toFixed(1)},${height} L${first.x.toFixed(1)},${height} Z` : "";
  return { linePath, areaPath };
}
