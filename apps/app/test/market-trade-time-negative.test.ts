import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("a market trade time below zero does not read as just now", () => {
  expect(decodeMarketTrades([{ id: "t1", createdAt: -1 }])[0]?.timeAgoLabel).toBe("");
});
