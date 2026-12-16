import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("reads a market trade trader npc flag sent as is_npc", () => {
  const data = decodeMarketTrades([{ id: "t-1", is_npc: true }]);
  expect(data[0]?.isNpc).toBe(true);
});
