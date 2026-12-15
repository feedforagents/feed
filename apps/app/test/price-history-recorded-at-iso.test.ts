import { expect, it } from "vitest";
import { decodeMarketPriceHistory } from "../src/web/types.ts";

it("read a price history recorded-at sent as an ISO timestamp", () => {
  const points = decodeMarketPriceHistory([{ recordedAt: "2023-11-14T22:13:20.000Z", priceCents: 4200 }]);
  expect(points).toHaveLength(1);
  expect(points[0]?.recordedAt).toBe(1_700_000_000_000);
});
