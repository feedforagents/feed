import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("a search account sent twice reads once in user search", () => {
  const data = decodeUsersSearch([{ id: "a1", handle: "a" }, { id: "a1", handle: "a" }]);
  expect(data.accounts).toHaveLength(1);
});
