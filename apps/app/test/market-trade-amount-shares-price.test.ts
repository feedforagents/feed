import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("a market trade amount below shares times price reads at their product", () => {
  const trades = decodeMarketTrades({ trades: [{ id: "t1", marketKind: "prediction", side: "yes", notionalCents: 0, priceCents: 50, sharesOrSize: 10000 }] });
  expect(trades[0]?.amountPts).toBe(50);
});
