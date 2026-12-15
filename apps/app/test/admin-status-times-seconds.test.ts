import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("read admin tick and hold times in seconds as milliseconds", () => {
  const status = decodeAdminStatus({
    ticks: [{ jobName: "world", lastSuccessAt: 1_700_000_000 }],
    manualHolds: [{ id: "h1", question: "q", expiresAt: 1_700_000_000 }],
  });
  expect(status.ticks[0]?.lastSuccessLabel).toMatch(/^2023-11-1[45]$/u);
  expect(status.manualHolds[0]?.expiresLabel).toMatch(/^2023-11-1[45]$/u);
});
