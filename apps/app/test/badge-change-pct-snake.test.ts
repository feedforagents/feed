import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a market badge change percent sent as change_pct", () => {
  const data = decodePost({ id: "p-1", marketBadge: { kind: "perp", ticker: "BTC", change_pct: -2.5 } });
  expect(data?.card.marketBadge?.changePct).toBe(-2.5);
});
