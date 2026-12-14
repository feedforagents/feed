import { expect, it } from "vitest";
import { decodeWorldStatus } from "../src/web/types.ts";

it("a world clock or count that is not whole reads as whole", () => {
  const status = decodeWorldStatus({
    currentDay: 3.7,
    currentHour: 5.9,
    activeMarketsCount: 12.9,
    totalPostsCount: 100.2,
    activeActorsCount: 7.8,
  });
  expect(status?.currentDay).toBe(3);
  expect(status?.currentHour).toBe(5);
  expect(status?.activeMarketsCount).toBe(12);
  expect(status?.totalPostsCount).toBe(100);
  expect(status?.activeActorsCount).toBe(7);
});
