import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("perp open interest below one side reads at that side", () => {
  expect(decodePerpMarket({ ticker: "X", longOiCents: 10000, shortOiCents: 8000, openInterestCents: 5000 })?.openInterestCents).toBe(10000);
});
