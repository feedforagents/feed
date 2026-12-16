import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("reads a perp preview liquidation price sent as liquidation_price_cents", () => {
  const data = decodePerpPreview({ ticker: "BTC", liquidation_price_cents: 9000 });
  expect(data?.liquidationPriceCents).toBe(9000);
});
