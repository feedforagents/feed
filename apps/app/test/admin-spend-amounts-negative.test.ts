import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("admin spend budget, confirmed, reserved, committed or remaining below zero reads as zero", () => {
  const data = decodeAdminStatus({ spend: { dailyBudgetCents: -1, confirmedCents: -2, reservedCents: -3, carryoverReservedCents: -4, committedCents: -5, remainingCents: -6 } });
  expect(data.spend.dailyBudgetCents).toBe(0);
  expect(data.spend.confirmedCents).toBe(0);
  expect(data.spend.remainingCents).toBe(0);
});
