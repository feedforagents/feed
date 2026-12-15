import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("admin spend committed below its parts reads at their sum", () => {
  const status = decodeAdminStatus({ spend: { confirmedCents: 100, reservedCents: 50, carryoverReservedCents: 25, committedCents: 100 } });
  expect(status.spend.committedCents).toBe(175);
});
