import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("reads admin tick health sent as tick_health", () => {
  const data = decodeAdminStatus({ tick_health: [{ jobName: "j1" }] });
  expect(data.ticks).toHaveLength(1);
  expect(data.ticks[0]?.jobName).toBe("j1");
});
