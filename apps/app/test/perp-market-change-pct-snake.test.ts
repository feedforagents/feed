import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("reads a perp market change percent sent as change_pct", () => {
  const data = decodePerpMarket({ ticker: "BTC", change_pct: 2.5 });
  expect(data?.change24hPct).toBe(2.5);
});
