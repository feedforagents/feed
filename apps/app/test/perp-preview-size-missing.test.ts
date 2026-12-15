import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("a perp preview size with none sent reads as collateral times leverage", () => {
  expect(decodePerpPreview({ ticker: "X", collateralCents: 1000, leverage: 5 })?.sizeCents).toBe(5000);
});
