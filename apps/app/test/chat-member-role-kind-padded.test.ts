import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("read a padded chat member role and kind as the values they name", () => {
  const chats = decodeChats([{
    id: "c1",
    kind: "group",
    members: [
      { memberId: "m1", handle: "ada", role: " owner ", memberKind: " user " },
      { memberId: "m2", handle: "bob", role: " admin ", memberKind: " npc " },
    ],
  }], "m1");
  expect(chats[0]?.members.map((m) => [m.role, m.memberKind])).toEqual([
    ["owner", "user"],
    ["admin", "npc"],
  ]);
});
