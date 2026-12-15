import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("a perp preview total debit with none sent reads as collateral plus fee", () => {
  expect(decodePerpPreview({ ticker: "X", collateralCents: 1000, feeCents: 25 })?.totalDebitCents).toBe(1025);
});
