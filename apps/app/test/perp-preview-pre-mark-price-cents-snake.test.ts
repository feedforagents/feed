import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("reads a perp preview pre-mark price sent as pre_mark_price_cents", () => {
  const data = decodePerpPreview({ ticker: "BTC", pre_mark_price_cents: 12000 });
  expect(data?.preMarkPriceCents).toBe(12000);
});
