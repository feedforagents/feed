import { expect, it } from "vitest";
import { decodeAdminWorldFacts } from "../src/web/types.ts";

it("read an admin world fact created-at sent as an ISO timestamp", () => {
  const facts = decodeAdminWorldFacts([{ id: "f1", factText: "x", createdAt: "2023-11-14T22:13:20.000Z" }]);
  expect(facts[0]?.createdAtLabel).toMatch(/^2023-11-1[45]$/u);
});
