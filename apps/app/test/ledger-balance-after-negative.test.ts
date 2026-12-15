import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("a ledger balance-after below zero reads as zero", () => {
  const data = decodeEconomy({ ledger: [{ id: "l1", deltaCents: -10, balanceAfterCents: -5 }] });
  expect(data.ledger[0]?.balanceAfterCents).toBe(0);
  expect(data.ledger[0]?.deltaCents).toBe(-10);
});
