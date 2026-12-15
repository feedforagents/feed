import { expect, it } from "vitest";
import { decodeEconomy } from "../src/web/types.ts";

it("a ledger entry time below zero reads as no time", () => {
  expect(decodeEconomy({ ledger: [{ id: "l1", createdAt: -1 }] }).ledger[0]?.createdAtMs).toBe(0);
});
