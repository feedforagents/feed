import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("a market trade sent twice reads once in the trade list", () => {
  const trades = decodeMarketTrades([
    { id: "t1", traderId: "u1", notionalCents: 500 },
    { id: "t1", traderId: "u1", notionalCents: 900 },
    { id: "t2", traderId: "u2", notionalCents: 300 },
  ]);
  expect(trades.map((t) => t.id)).toEqual(["t1", "t2"]);
  expect(trades[0]?.amountPts).toBe(5);
});
