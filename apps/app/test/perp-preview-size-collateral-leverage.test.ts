import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("a perp preview size below collateral times leverage reads at their product", () => {
  expect(decodePerpPreview({ ticker: "X", collateralCents: 1000, leverage: 5, sizeCents: 100 })?.sizeCents).toBe(5000);
});
