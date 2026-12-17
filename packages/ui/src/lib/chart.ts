import type { MarketTimeRange } from "../components/LightweightChartBase.tsx";

const RANGE_MS: Record<Exclude<MarketTimeRange, "ALL">, number> = {
  "1H": 60 * 60 * 1000,
  "4H": 4 * 60 * 60 * 1000,
  "1D": 24 * 60 * 60 * 1000,
  "1W": 7 * 24 * 60 * 60 * 1000,
};

function toMs(time: number): number {
  return time > 1e11 ? time : time * 1000;
}

export function filterChartPointsByRange<T extends { readonly time: number }>(
  points: readonly T[],
  timeRange: MarketTimeRange,
): T[] {
  if (points.length === 0) return [];
  // Unsorted input is supported: the returned series is always ascending by
  // time (the sort is stable, so equal-time points keep their input order).
  const sorted = [...points].sort((a, b) => toMs(a.time) - toMs(b.time));
  if (timeRange === "ALL") return sorted;
  const latestMs = toMs(sorted[sorted.length - 1]!.time);
  const cutoff = latestMs - RANGE_MS[timeRange];
  const filtered = sorted.filter((pt) => toMs(pt.time) >= cutoff);
  if (filtered.length >= 2) return filtered;
  // On a timestamp tie the last point at the maximum time wins, matching
  // what the old `.at(-1)` picked on sorted input.
  const prior = sorted
    .filter((pt) => toMs(pt.time) < cutoff)
    .reduce<T | undefined>((latest, pt) => (latest === undefined || toMs(pt.time) >= toMs(latest.time) ? pt : latest), undefined);
  return prior === undefined ? filtered : [prior, ...filtered];
}
