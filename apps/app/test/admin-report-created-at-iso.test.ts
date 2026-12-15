import { expect, it } from "vitest";
import { decodeAdminReports } from "../src/web/types.ts";

it("read an admin report created-at sent as an ISO timestamp", () => {
  const reports = decodeAdminReports([{ id: "r1", createdAt: "2023-11-14T22:13:20.000Z" }]);
  expect(reports[0]?.createdAtLabel).toMatch(/^2023-11-1[45]$/u);
});
