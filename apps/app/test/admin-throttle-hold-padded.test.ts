import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("read a padded admin throttle level and hold timeframe as the values they name", () => {
  const admin = decodeAdminStatus({ spend: { throttleLevel: " ThrottleNormal " }, manualHolds: [{ id: "m1", timeframe: " 1h " }] });
  expect(admin.spend.throttleLevel).toBe("ThrottleNormal");
  expect(admin.manualHolds[0]?.timeframe).toBe("1h");
});
