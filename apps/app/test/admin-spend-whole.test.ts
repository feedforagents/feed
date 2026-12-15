import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("admin spend limits that are not whole read as whole", () => {
  const status = decodeAdminStatus({
    spend: {
      dailyBudgetCents: -100.5,
      confirmedCents: 10.9,
      reservedCents: -1,
      maxStepsAllowed: 2.5,
      effectiveBatchSize: -3,
    },
  });
  expect(status.spend.dailyBudgetCents).toBe(0);
  expect(status.spend.confirmedCents).toBe(10);
  expect(status.spend.reservedCents).toBe(0);
  expect(status.spend.maxStepsAllowed).toBe(2);
  expect(status.spend.effectiveBatchSize).toBe(0);
});
