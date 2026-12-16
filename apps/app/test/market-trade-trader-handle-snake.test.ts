import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("reads a market trade trader handle sent as trader_handle", () => {
  const data = decodeMarketTrades([{ id: "t-1", trader_handle: "alpha" }]);
  expect(data[0]?.handle).toBe("alpha");
});
