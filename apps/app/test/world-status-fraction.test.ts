import { expect, it } from "vitest";
import { decodeWorldStatus } from "../src/web/types.ts";

it("world day, hour and counts that are fractional read as whole numbers", () => {
  const world = decodeWorldStatus({ currentDay: 1.5, currentHour: 2.5, activeMarketsCount: 3.5, totalPostsCount: 4.5, activeActorsCount: 5.5 });
  expect(world?.currentDay).toBe(1);
  expect(world?.currentHour).toBe(2);
  expect(world?.activeMarketsCount).toBe(3);
  expect(world?.totalPostsCount).toBe(4);
  expect(world?.activeActorsCount).toBe(5);
});
