import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("reads admin world state sent as world_state", () => {
  const data = decodeAdminStatus({ world_state: { currentDay: 7 } });
  expect(data.currentDay).toBe(7);
});
