import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("reads a perp open interest sent as open_interest_cents", () => {
  const data = decodePerpMarket({ ticker: "BTC", open_interest_cents: 12345 });
  expect(data?.openInterestCents).toBe(12345);
});
