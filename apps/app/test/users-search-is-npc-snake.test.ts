import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("reads a users-search npc flag sent as is_npc", () => {
  const data = decodeUsersSearch([{ handle: "alpha", is_npc: true }]);
  expect(data.actors[0]?.username).toBe("alpha");
});
