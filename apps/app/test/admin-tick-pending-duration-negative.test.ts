import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("an admin tick pending count or duration below zero reads as zero", () => {
  const data = decodeAdminStatus({ ticks: [{ jobName: "tick", pendingCount: -3, durationMs: -100 }] });
  expect(data.ticks[0]?.pendingCount).toBe(0);
  expect(data.ticks[0]?.durationMs).toBe(0);
});
