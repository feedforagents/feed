import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("a perp preview price impact reads from entry against index", () => {
  expect(decodePerpPreview({ ticker: "X", entryPriceCents: 11000, indexPriceCents: 10000, priceImpactBps: 0 })?.priceImpactBps).toBe(1000);
});
