import { expect, it } from "vitest";
import { decodeAdminReports } from "../src/web/types.ts";

it("a report sent twice reads once in the admin queue", () => {
  const rows = decodeAdminReports([
    { id: "r1", targetId: "p1", reason: "spam" },
    { id: "r1", targetId: "p1", reason: "spam again" },
    { id: "r2", targetId: "p2", reason: "abuse" },
  ]);
  expect(rows.map((r) => r.id)).toEqual(["r1", "r2"]);
  expect(rows[0]?.reason).toBe("spam");
});
