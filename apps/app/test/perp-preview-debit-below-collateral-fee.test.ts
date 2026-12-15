import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("a perp preview total debit below collateral plus fee reads at their sum", () => {
  expect(decodePerpPreview({ ticker: "X", collateralCents: 1000, feeCents: 25, totalDebitCents: 100 })?.totalDebitCents).toBe(1025);
});
