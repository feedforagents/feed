import { expect, it } from "vitest";
import { decodeMarketPriceHistory } from "../src/web/types.ts";

it("a price history timestamp sent twice reads as one point", () => {
  expect(decodeMarketPriceHistory([{ recordedAt: 1, priceCents: 1 }, { recordedAt: 1, priceCents: 2 }])).toHaveLength(1);
});
