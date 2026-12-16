import { expect, it } from "vitest";
import { decodePost } from "../src/web/types.ts";

it("reads a market badge odds percent sent as odds_pct", () => {
  const data = decodePost({ id: "p-1", marketBadge: { kind: "prediction", ticker: "BTC", odds_pct: 64 } });
  expect(data?.card.marketBadge?.oddsPct).toBe(64);
});
