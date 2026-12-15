import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("a user search handle sent twice reads once", () => {
  expect(decodeUsersSearch({ items: [{ handle: "a" }, { handle: "A" }] }).accounts).toHaveLength(1);
});
