import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("read a padded market trade side as the side it names", () => {
  const trades = decodeMarketTrades([
    { id: "t1", side: " Buy " },
    { id: "t2", side: " Sell " },
  ]);
  expect(trades.map((t) => t.actionLabel)).toEqual(["BUY", "SELL"]);
  expect(trades.map((t) => t.tone)).toEqual(["ok", "destructive"]);
});
