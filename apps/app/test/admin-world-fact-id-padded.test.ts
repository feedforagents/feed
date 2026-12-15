import { expect, it } from "vitest";
import { decodeAdminWorldFacts } from "../src/web/types.ts";

it("read a padded admin world fact id as the bare id", () => {
  const facts = decodeAdminWorldFacts([{ id: " f1 ", factText: "x" }]);
  expect(facts[0]?.id).toBe("f1");
});
