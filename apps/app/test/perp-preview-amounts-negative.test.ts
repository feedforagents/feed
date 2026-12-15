import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("perp preview collateral, size, fee and debit that are negative read as zero", () => {
  const preview = decodePerpPreview({ ticker: "BTC", collateralCents: -100, sizeCents: -200, feeCents: -1, totalDebitCents: -300 });
  expect(preview?.collateralCents).toBe(0);
  expect(preview?.sizeCents).toBe(0);
  expect(preview?.feeCents).toBe(0);
  expect(preview?.totalDebitCents).toBe(0);
});
