import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("read a market trade trader kind with any casing or padding", () => {
  const trades = decodeMarketTrades([{ id: "t1", traderKind: " NPC ", side: "yes", priceCents: 4200 }]);
  expect(trades[0]?.isNpc).toBe(true);
});
