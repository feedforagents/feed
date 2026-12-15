import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("read a padded admin spend day and tick job name as the values they name", () => {
  const admin = decodeAdminStatus({ ticks: [{ jobName: " tick " }], spend: { utcDay: " 2026-12-15 " } });
  expect(admin.spend.utcDay).toBe("2026-12-15");
  expect(admin.ticks[0]?.jobName).toBe("tick");
});
