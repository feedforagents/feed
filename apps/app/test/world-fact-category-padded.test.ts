import { expect, it } from "vitest";
import { decodeAdminWorldFacts } from "../src/web/types.ts";

it("read a padded admin world fact category as the category it names", () => {
  expect(decodeAdminWorldFacts([{ id: "f1", category: " sports " }])[0]?.category).toBe("sports");
});
