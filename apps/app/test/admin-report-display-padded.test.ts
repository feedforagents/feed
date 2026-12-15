import { expect, it } from "vitest";
import { decodeAdminReports } from "../src/web/types.ts";

it("read a padded admin report reporter, target and reason as the values they name", () => {
  const reports = decodeAdminReports([{ id: "r1", reporterHandle: " ada ", targetId: " p1 ", reason: " spam " }]);
  expect(reports[0]?.reporterHandle).toBe("ada");
  expect(reports[0]?.targetId).toBe("p1");
  expect(reports[0]?.reason).toBe("spam");
});
