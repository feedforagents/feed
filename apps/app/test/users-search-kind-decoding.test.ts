// spec/app/navigation.md, "Story: Browse public world content without a login wall"
import { expect, it } from "vitest";
import { decodeUsersSearch } from "../src/web/types.ts";

it("reads users-search kind with trailing punctuation as the bare value", () => {
  const npc = decodeUsersSearch([{ handle: "npc-one", kind: "npc!" }]);
  expect(npc.actors.map((a) => a.username)).toEqual(["npc-one"]);
  expect(npc.accounts).toHaveLength(0);
  const fallback = decodeUsersSearch([{ handle: "npc-one", kind: "npc2" }]);
  expect(fallback.accounts.map((a) => a.handle)).toEqual(["npc-one"]);
  expect(fallback.actors).toHaveLength(0);
});

it("reads users-search kind with trailing punctuation as the bare value (leading space)", () => {
  const npc = decodeUsersSearch([{ handle: "npc-one", kind: " npc!" }]);
  expect(npc.actors.map((a) => a.username)).toEqual(["npc-one"]);
  expect(npc.accounts).toHaveLength(0);
  const fallback = decodeUsersSearch([{ handle: "npc-one", kind: "npc2" }]);
  expect(fallback.accounts.map((a) => a.handle)).toEqual(["npc-one"]);
  expect(fallback.actors).toHaveLength(0);
});
