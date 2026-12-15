import { expect, it } from "vitest";
import { decodeAdminWorldFacts } from "../src/web/types.ts";

it("read an admin world fact created-at in seconds as milliseconds", () => {
  const facts = decodeAdminWorldFacts([{ id: "f1", factText: "t", createdAt: 1_700_000_000 }]);
  expect(facts[0]?.createdAtLabel).toMatch(/^2023-11-1[45]$/u);
});
