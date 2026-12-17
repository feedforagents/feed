import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("reads a perp preview mark price sent as mark_price_cents", () => {
  const data = decodePerpPreview({ ticker: "BTC", mark_price_cents: 12345 });
  expect(data?.preMarkPriceCents).toBe(12345);
});
