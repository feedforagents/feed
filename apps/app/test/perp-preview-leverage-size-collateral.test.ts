import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("a perp preview leverage below its size over collateral reads at that ratio", () => {
  expect(decodePerpPreview({ ticker: "X", sizeCents: 5000, collateralCents: 1000, leverage: 1 })?.leverage).toBe(5);
});
