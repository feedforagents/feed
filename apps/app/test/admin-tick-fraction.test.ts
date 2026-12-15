import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("admin tick pending count and duration that are fractional read as whole numbers", () => {
  const status = decodeAdminStatus({ ticks: [{ jobName: "tick", pendingCount: 2.5, durationMs: 1500.5 }] });
  expect(status.ticks[0]?.pendingCount).toBe(2);
  expect(status.ticks[0]?.durationMs).toBe(1500);
});
