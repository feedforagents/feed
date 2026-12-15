import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("a search actor sent as not parody does not read as parody", () => {
  const data = decodeUsersSearch([{ id: "a1", handle: "a", kind: "npc", isParody: false }]);
  expect(data.actors[0]?.isParody).toBe(false);
});
