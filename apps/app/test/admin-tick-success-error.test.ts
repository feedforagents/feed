import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("an admin tick that last succeeded carries no stale error", () => {
  expect(decodeAdminStatus({ ticks: [{ jobName: "j", lastStatus: "success", lastError: "boom" }] }).ticks[0]?.lastError).toBeNull();
});
