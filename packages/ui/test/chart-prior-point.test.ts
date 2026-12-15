import { expect, test } from "vitest";
import { filterChartPointsByRange } from "../src/lib/chart.ts";

const HOUR = 3600_000;

test("a quiet market's 1H range keeps the latest point before the range even when points arrive out of order", () => {
  const now = Date.now();
  const points = [
    { time: now - 27 * HOUR, yesPrice: 0.55 },
    { time: now - 25 * HOUR, yesPrice: 0.6 },
    { time: now - 48 * HOUR, yesPrice: 0.4 },
  ];
  expect(filterChartPointsByRange(points, "1H")).toEqual([
    { time: now - 27 * HOUR, yesPrice: 0.55 },
    { time: now - 25 * HOUR, yesPrice: 0.6 },
  ]);
});
