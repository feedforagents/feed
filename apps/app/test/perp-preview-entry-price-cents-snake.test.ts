import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("reads a perp preview entry price sent as entry_price_cents", () => {
  const data = decodePerpPreview({ ticker: "BTC", entry_price_cents: 12345 });
  expect(data?.entryPriceCents).toBe(12345);
});
