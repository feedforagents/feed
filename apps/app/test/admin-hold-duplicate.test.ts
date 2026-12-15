import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("an admin manual hold sent twice reads once", () => {
  expect(decodeAdminStatus({ manualHolds: [{ id: "m1" }, { id: "m1" }] }).manualHolds).toHaveLength(1);
});
