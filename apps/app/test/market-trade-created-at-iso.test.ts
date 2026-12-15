import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("read a market trade created-at sent as an ISO timestamp", () => {
  const trades = decodeMarketTrades([{ id: "t1", marketKind: "perp", side: "long", createdAt: "2023-11-14T22:13:20.000Z" }]);
  expect(trades[0]?.timeAgoLabel).toMatch(/^2023-11-1[45]$/u);
});
