import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("perp open interest below its long plus short reads at their sum", () => {
  expect(decodePerpMarket({ ticker: "X", longOiCents: 4000, shortOiCents: 3000, openInterestCents: 100 })?.openInterestCents).toBe(7000);
});
