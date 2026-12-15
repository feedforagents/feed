import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("read a market trade created-at in seconds as milliseconds", () => {
  const trades = decodeMarketTrades([{ id: "t1", createdAt: 1_700_000_000 }]);
  expect(trades[0]?.timeAgoLabel).toMatch(/^2023-11-1[45]$/u);
});
