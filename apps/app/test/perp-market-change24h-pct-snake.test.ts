import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("reads a perp market 24h change sent as change24h_pct", () => {
  const data = decodePerpMarket({ ticker: "BTC", change24h_pct: 2.5 });
  expect(data?.change24hPct).toBe(2.5);
});
