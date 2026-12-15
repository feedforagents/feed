import { expect, it } from "vitest";
import { decodeAdminReports } from "../src/web/types.ts";

it("read a padded admin report target kind and status as the values they name", () => {
  const rows = decodeAdminReports([{ id: "r1", targetKind: " user ", status: " open " }]);
  expect(rows[0]?.targetKind).toBe("user");
  expect(rows[0]?.status).toBe("open");
});
