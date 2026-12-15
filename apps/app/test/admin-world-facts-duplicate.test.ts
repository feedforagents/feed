import { expect, it } from "vitest";
import { decodeAdminWorldFacts } from "../src/web/types.ts";

it("a world fact sent twice reads once in the admin fact list", () => {
  const rows = decodeAdminWorldFacts([
    { id: "f1", factText: "First fact" },
    { id: "f1", factText: "First fact again" },
    { id: "f2", factText: "Other fact" },
  ]);
  expect(rows.map((r) => r.id)).toEqual(["f1", "f2"]);
  expect(rows[0]?.factText).toBe("First fact");
});
