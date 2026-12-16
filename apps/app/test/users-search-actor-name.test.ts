import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("a users-search actor does not carry a name", () => {
  const data = decodeUsersSearch([{ handle: "bot", kind: "npc", displayName: "Bobby" }]);
  expect(data.actors[0]?.name).toBe("bot");
});
