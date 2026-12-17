import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("reads a perp market 24h volume sent as volume24h_cents", () => {
  const data = decodePerpMarket({ ticker: "BTC", volume24h_cents: 99900 });
  expect(data?.volume24hCents).toBe(99900);
});
