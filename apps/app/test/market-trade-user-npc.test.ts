import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("a market trade by a user trader does not read as npc", () => {
  const data = decodeMarketTrades([{ id: "t1", traderKind: "user", isNpc: true }]);
  expect(data[0]?.isNpc).toBe(false);
});
