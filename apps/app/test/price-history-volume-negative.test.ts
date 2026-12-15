import { expect, it } from "vitest";
import { decodeMarketPriceHistory } from "../src/web/types.ts";

it("a price history point volume below zero reads as zero", () => {
  expect(decodeMarketPriceHistory([{ recordedAt: 1, volumeCents: -5 }])[0]?.volumeCents).toBe(0);
});
