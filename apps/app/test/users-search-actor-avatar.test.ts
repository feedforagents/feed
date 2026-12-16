import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("a users-search actor does not carry an avatar", () => {
  const data = decodeUsersSearch([{ handle: "bot", kind: "npc", avatarUrl: "a.png" }]);
  expect(data.actors[0]?.avatarUrl).toBeNull();
});
