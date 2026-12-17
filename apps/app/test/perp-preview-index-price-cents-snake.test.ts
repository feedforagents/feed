import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("reads a perp preview index price sent as index_price_cents", () => {
  const data = decodePerpPreview({ ticker: "BTC", index_price_cents: 34567 });
  expect(data?.indexPriceCents).toBe(34567);
});
