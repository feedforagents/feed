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

test("on a timestamp tie the prior point is the last point at that time, like the old .at(-1) on sorted input", () => {
  const now = Date.now();
  const points = [
    { time: now - 27 * HOUR, yesPrice: 0.55 },
    { time: now - 27 * HOUR, yesPrice: 0.57 },
    { time: now - 25 * HOUR, yesPrice: 0.6 },
  ];
  expect(filterChartPointsByRange(points, "1H")).toEqual([
    { time: now - 27 * HOUR, yesPrice: 0.57 },
    { time: now - 25 * HOUR, yesPrice: 0.6 },
  ]);
});

test("unsorted in-range points come back ascending by time instead of zigzagging", () => {
  const now = Date.now();
  const points = [
    { time: now - 10 * 60_000, yesPrice: 0.61 },
    { time: now - 50 * 60_000, yesPrice: 0.59 },
    { time: now - 30 * 60_000, yesPrice: 0.6 },
  ];
  expect(filterChartPointsByRange(points, "1H").map((pt) => pt.yesPrice)).toEqual([0.59, 0.6, 0.61]);
  expect(filterChartPointsByRange(points, "ALL").map((pt) => pt.yesPrice)).toEqual([0.59, 0.6, 0.61]);
});
