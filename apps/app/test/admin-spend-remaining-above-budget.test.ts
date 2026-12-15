import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("admin spend remaining above budget minus committed reads at what is left", () => {
  const status = decodeAdminStatus({ spend: { dailyBudgetCents: 5000, committedCents: 4000, remainingCents: 20000 } });
  expect(status.spend.remainingCents).toBe(1000);
});
