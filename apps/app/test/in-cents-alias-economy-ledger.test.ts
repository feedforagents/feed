import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("reads total fees paid sent as total_fees_paid_in_cents", () => {
  const data = decodeEconomy({ economy: { accountId: "a1", total_fees_paid_in_cents: 1234 }, ledger: [] });
  expect(data.economy?.totalFeesPaidCents).toBe(1234);
});

it("reads ledger delta sent as deltaInCents", () => {
  const data = decodeEconomy({ economy: null, ledger: [{ id: "l1", kind: "fee", deltaInCents: -500 }] });
  expect(data.ledger[0]?.deltaCents).toBe(-500);
});

it("reads ledger balance after sent as balance_after_in_cents", () => {
  const data = decodeEconomy({ economy: null, ledger: [{ id: "l1", kind: "fee", balance_after_in_cents: 9500 }] });
  expect(data.ledger[0]?.balanceAfterCents).toBe(9500);
});
