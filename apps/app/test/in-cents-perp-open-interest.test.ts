import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("reads perp short open interest sent as shortOiInCents", () => {
  const data = decodePerpMarket({ ticker: "BTC", shortOiInCents: 55500 });
  expect(data?.shortOiCents).toBe(55500);
});

it("reads perp open interest sent as open_interest_in_cents", () => {
  const data = decodePerpMarket({ ticker: "BTC", open_interest_in_cents: 88800 });
  expect(data?.openInterestCents).toBe(88800);
});

it("reads perp 24h volume sent as volume24hInCents", () => {
  const data = decodePerpMarket({ ticker: "BTC", volume24hInCents: 99900 });
  expect(data?.volume24hCents).toBe(99900);
});
