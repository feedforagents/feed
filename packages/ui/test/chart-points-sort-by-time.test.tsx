import { expect, it } from "vitest";
import { filterChartPointsByRange } from "../src/lib/chart.ts";
it("filterChartPointsByRange returns out-of-order history in time order", () => {
  const now = 1700000000000;
  const hour = 3600_000;
  const points = [
    { time: now, yesPrice: 0.6 },
    { time: now - 2 * hour, yesPrice: 0.4 },
    { time: now - hour / 2, yesPrice: 0.55 },
  ];
  expect(filterChartPointsByRange(points, "ALL").map((pt) => pt.yesPrice)).toEqual([0.4, 0.55, 0.6]);
  expect(filterChartPointsByRange(points, "1H").map((pt) => pt.yesPrice)).toEqual([0.55, 0.6]);
  const sorted = [points[1], points[2], points[0]];
  expect(filterChartPointsByRange(sorted, "ALL")).toEqual(sorted);
});
