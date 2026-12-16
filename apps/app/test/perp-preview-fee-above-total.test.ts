import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("a perp preview fee above its total debit reads at the total debit", () => {
  const data = decodePerpPreview({ ticker: "ABC", feeCents: 500, totalDebitCents: 300 });
  expect(data?.feeCents).toBe(300);
});
