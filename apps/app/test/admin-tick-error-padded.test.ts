import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("read a padded admin tick error as the error it names", () => {
  const status = decodeAdminStatus({ ticks: [{ jobName: "settle", lastError: " boom " }] });
  expect(status.ticks[0]?.lastError).toBe("boom");
});
