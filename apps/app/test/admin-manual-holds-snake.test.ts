import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("reads admin manual holds sent as manual_holds", () => {
  const data = decodeAdminStatus({ manual_holds: [{ id: "h1", question: "Q?" }] });
  expect(data.manualHolds).toHaveLength(1);
  expect(data.manualHolds[0]?.id).toBe("h1");
});
