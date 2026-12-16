import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("reads a perp preview estimated liquidation price sent as estimated_liquidation_price_cents", () => {
  const data = decodePerpPreview({ ticker: "BTC", estimated_liquidation_price_cents: 10000 });
  expect(data?.liquidationPriceCents).toBe(10000);
});
