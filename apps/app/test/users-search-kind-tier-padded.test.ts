import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("read a padded users-search kind and actor tier as the values they name", () => {
  const data = decodeUsersSearch([{ handle: "alice", kind: " npc ", tier: " S " }]);
  expect(data.accounts).toHaveLength(0);
  expect(data.actors[0]?.tier).toBe("S");
});
