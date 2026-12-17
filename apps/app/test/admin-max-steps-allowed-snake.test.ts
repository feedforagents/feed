import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("reads admin max steps sent as max_steps_allowed", () => {
  const data = decodeAdminStatus({ spend: { max_steps_allowed: 9 } });
  expect(data.spend.maxStepsAllowed).toBe(9);
});
