import { expect, it } from "vitest";
import { decodePerpPreview } from "../src/web/types.ts";

it("reads a perp preview total debit sent as total_debit_cents", () => {
  const data = decodePerpPreview({ ticker: "BTC", total_debit_cents: 5025 });
  expect(data?.totalDebitCents).toBe(5025);
});
