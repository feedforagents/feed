import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("a person sent twice reads once in user search", () => {
  const data = decodeUsersSearch([
    { id: "u1", handle: "ada" },
    { id: "u1", handle: "ada" },
    { id: "n1", handle: "npc-one", kind: "npc" },
    { id: "n1", handle: "npc-one", kind: "npc" },
    { id: "u2", handle: "bob" },
  ]);
  expect(data.accounts.map((a) => a.handle)).toEqual(["ada", "bob"]);
  expect(data.actors.map((a) => a.username)).toEqual(["npc-one"]);
});
