import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("admin day, hour, max steps and batch size that are negative or fractional read plainly", () => {
  const data = decodeAdminStatus({ currentDay: -3, currentHour: 2.5, spend: { maxStepsAllowed: -1, effectiveBatchSize: 6.5 } });
  expect(data.currentDay).toBe(1);
  expect(data.currentHour).toBe(2);
  expect(data.spend.maxStepsAllowed).toBe(0);
  expect(data.spend.effectiveBatchSize).toBe(6);
});
