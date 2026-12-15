import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("admin spend remaining with none sent reads as budget minus committed", () => {
  const status = decodeAdminStatus({ spend: { dailyBudgetCents: 5000, committedCents: 4000 } });
  expect(status.spend.remainingCents).toBe(1000);
});
