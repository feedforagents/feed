import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a post market badge sent as market_badge", () => {
  const data = decodePost({ id: "p-1", market_badge: { kind: "perp", ticker: "BTC" } });
  expect(data?.card.marketBadge?.ticker).toBe("BTC");
});
