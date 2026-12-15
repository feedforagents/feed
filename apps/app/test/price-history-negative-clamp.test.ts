import { expect, it } from "vitest";
import { decodeMarketPriceHistory } from "../src/web/types.ts";

it("a price history point below zero reads at zero and its yes price inside 0-10000 bps", () => {
  const points = decodeMarketPriceHistory([{ recordedAt: 1700000000000, priceCents: -100, yesPriceBps: 12000, markPriceCents: -5, volumeCents: -50 }]);
  expect(points[0]?.priceCents).toBe(0);
  expect(points[0]?.yesPriceBps).toBe(10000);
  expect(points[0]?.markPriceCents).toBe(0);
  expect(points[0]?.volumeCents).toBe(0);
});
