import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("read a chat kind case-insensitively", () => {
  const chats = decodeChats([
    { id: "c1", kind: "Group" },
    { id: "c2", kind: "NPC_ALPHA" },
    { id: "c3", kind: "Direct" },
  ], "me");
  expect(chats.map((c) => c.chatType)).toEqual(["UserGroup", "NpcAlpha", "Direct"]);
});
