import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("reads admin throttle level sent as throttle_level", () => {
  const data = decodeAdminStatus({ spend: { throttle_level: "ThrottleSlow" } });
  expect(data.spend.throttleLevel).toBe("ThrottleSlow");
});
