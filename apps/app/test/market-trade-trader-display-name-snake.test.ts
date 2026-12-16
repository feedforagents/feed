import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("reads a market trade trader name sent as trader_display_name", () => {
  const data = decodeMarketTrades([{ id: "t-1", trader_display_name: "Alpha A" }]);
  expect(data[0]?.displayName).toBe("Alpha A");
});
