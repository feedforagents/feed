import { expect, it } from "vitest";
import { decodeAdminReports } from "../src/web/types.ts";

it("read a padded admin report id as the bare id", () => {
  const reports = decodeAdminReports([{ id: " r1 ", targetId: "p1" }]);
  expect(reports[0]?.id).toBe("r1");
});
