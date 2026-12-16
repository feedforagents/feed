import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("reads perp preview price impact sent as price_impact_bps", () => {
  const data = decodePerpPreview({ ticker: "BTC", price_impact_bps: 42 });
  expect(data?.priceImpactBps).toBe(42);
});
