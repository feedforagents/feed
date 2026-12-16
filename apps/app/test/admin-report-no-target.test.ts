import { expect, it } from "vitest";
import { decodeAdminReports } from "../src/web/types.ts";

it("an admin report with no target does not read as a report row", () => {
  const data = decodeAdminReports([{ id: "r1", reporterHandle: "a" }]);
  expect(data).toHaveLength(0);
});
