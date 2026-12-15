import { expect, it } from "vitest";
import { decodeAdminWorldFacts } from "../src/web/types.ts";

it("read a padded admin world fact text as the fact it names", () => {
  const facts = decodeAdminWorldFacts([{ id: "f1", factText: " Fact " }]);
  expect(facts[0]?.factText).toBe("Fact");
});
