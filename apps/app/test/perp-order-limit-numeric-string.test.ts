import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("read a numeric-string perp order limit as the number it names", () => {
  expect(decodePerpMarket({ ticker: "ABC", orderLimitCents: "5000" })?.orderLimitCents).toBe(5000);
});
