import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("a users-search user does not read as npc", () => {
  const data = decodeUsersSearch([{ handle: "a", kind: "user", isNpc: true }]);
  expect(data.accounts).toHaveLength(1);
  expect(data.actors).toHaveLength(0);
});
