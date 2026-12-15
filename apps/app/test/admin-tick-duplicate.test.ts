import { expect, it } from "vitest";
import { decodeAdminStatus } from "../src/web/types.ts";

it("an admin tick job sent twice reads once", () => {
  expect(decodeAdminStatus({ ticks: [{ jobName: "j1" }, { jobName: "j1" }] }).ticks).toHaveLength(1);
});
