import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("read a chat member role and kind case-insensitively", () => {
  const chats = decodeChats([
    {
      id: "c1",
      kind: "group",
      members: [
        { memberId: "m1", handle: "ada", role: "Owner", memberKind: "User" },
        { memberId: "m2", handle: "bob", role: "Admin", memberKind: "NPC" },
      ],
    },
  ], "m1");
  expect(chats[0]?.members.map((m) => [m.role, m.memberKind])).toEqual([
    ["owner", "user"],
    ["admin", "npc"],
  ]);
});
