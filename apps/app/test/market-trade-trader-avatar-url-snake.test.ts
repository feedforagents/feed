import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("reads a market trade trader avatar sent as trader_avatar_url", () => {
  const data = decodeMarketTrades([{ id: "t-1", trader_avatar_url: "https://x/a.png" }]);
  expect(data[0]?.avatarUrl).toBe("https://x/a.png");
});
