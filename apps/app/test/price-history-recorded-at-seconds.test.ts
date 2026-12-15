import { expect, it } from "vitest";
import { decodeMarketPriceHistory } from "../src/web/types.ts";

it("read a price history recorded-at in seconds as milliseconds", () => {
  const points = decodeMarketPriceHistory([{ recordedAt: 1_700_000_000, priceCents: 4200 }]);
  expect(points[0]?.recordedAt).toBe(1_700_000_000_000);
});
