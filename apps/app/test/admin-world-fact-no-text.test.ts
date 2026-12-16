import { expect, it } from "vitest";
import { decodeAdminWorldFacts } from "../src/web/types.ts";

it("an admin world fact with no fact text does not read as a fact row", () => {
  const data = decodeAdminWorldFacts([{ id: "f1", category: "markets" }]);
  expect(data).toHaveLength(0);
});
