import { expect, it } from "vitest";
import { decodeAdminReports } from "../src/web/types.ts";

it("an admin report time below zero does not read as just now", () => {
  expect(decodeAdminReports([{ id: "r1", createdAt: -1 }])[0]?.createdAtLabel).toBe("");
});
