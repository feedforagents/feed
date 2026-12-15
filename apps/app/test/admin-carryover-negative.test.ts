import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("admin carryover reserved spend below zero reads as zero", () => {
  expect(decodeAdminStatus({ spend: { carryoverReservedCents: -100 } }).spend.carryoverReservedCents).toBe(0);
});
