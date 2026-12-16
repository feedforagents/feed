import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("reads a perp preview execution price sent as execution_price_cents", () => {
  const data = decodePerpPreview({ ticker: "BTC", execution_price_cents: 12345 });
  expect(data?.entryPriceCents).toBe(12345);
});
