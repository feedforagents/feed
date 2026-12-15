import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("read a user search actor kind case-insensitively", () => {
  const result = decodeUsersSearch([
    { id: "a1", handle: "ada", kind: "NPC" },
    { id: "a2", handle: "bob", kind: " npc " },
    { id: "u1", handle: "cy", kind: "user" },
  ]);
  expect(result.actors.map((a) => a.username)).toEqual(["ada", "bob"]);
  expect(result.accounts.map((a) => a.handle)).toEqual(["cy"]);
});
