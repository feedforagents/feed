import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("a users-search actor does not carry a description", () => {
  const data = decodeUsersSearch([{ handle: "bot", kind: "npc", description: "hello" }]);
  expect(data.actors[0]?.description).toBe("");
});
