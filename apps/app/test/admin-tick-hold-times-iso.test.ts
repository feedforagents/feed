import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("read admin tick and manual hold times sent as ISO timestamps", () => {
  const status = decodeAdminStatus({
    ticks: [{ jobName: "settle", lastSuccessAt: "2023-11-14T22:13:20.000Z" }],
    manualHolds: [{ id: "m1", question: "q", expiresAt: "2023-11-14T22:13:20.000Z" }],
  });
  expect(status.ticks[0]?.lastSuccessLabel).toMatch(/^2023-11-1[45]$/u);
  expect(status.manualHolds[0]?.expiresLabel).toMatch(/^2023-11-1[45]$/u);
});
