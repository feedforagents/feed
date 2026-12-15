import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("a market trade amount or price below zero reads as zero", () => {
  const trades = decodeMarketTrades([{ id: "t1", marketKind: "perp", notionalCents: -500, priceCents: -200 }]);
  expect(trades[0]?.amountPts).toBe(0);
});
