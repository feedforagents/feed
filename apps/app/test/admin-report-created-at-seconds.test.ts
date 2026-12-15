import { expect, it } from "vitest";
import { decodeAdminReports } from "../src/web/types.ts";

it("read an admin report created-at in seconds as milliseconds", () => {
  const reports = decodeAdminReports([{ id: "r1", createdAt: 1_700_000_000 }]);
  expect(reports[0]?.createdAtLabel).toMatch(/^2023-11-1[45]$/u);
});
