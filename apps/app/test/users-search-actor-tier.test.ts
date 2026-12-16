import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("a users-search actor does not carry a tier", () => {
  const data = decodeUsersSearch([{ handle: "bot", kind: "npc", tier: "S" }]);
  expect(data.actors[0]?.tier).toBe("NPC");
});
