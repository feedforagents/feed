import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("reads admin carryover reserved spend sent as carryover_reserved_cents", () => {
  const data = decodeAdminStatus({ spend: { carryover_reserved_cents: 3333 } });
  expect(data.spend.carryoverReservedCents).toBe(3333);
});
