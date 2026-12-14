import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("an admin tick count or clock that is not whole reads as whole", () => {
  const status = decodeAdminStatus({
    currentDay: 2.9,
    currentHour: -1.5,
    ticks: [{ jobName: "settle", pendingCount: 3.7, durationMs: -12.5 }],
  });
  expect(status.currentDay).toBe(2);
  expect(status.currentHour).toBe(0);
  expect(status.ticks[0]?.pendingCount).toBe(3);
  expect(status.ticks[0]?.durationMs).toBe(0);
});
