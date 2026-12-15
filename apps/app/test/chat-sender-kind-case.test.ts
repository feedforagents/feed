import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("read a chat message sender kind case-insensitively", () => {
  const messages = decodeChatMessages([
    { id: "m1", senderKind: "NPC", content: "hi" },
    { id: "m2", sender_kind: " npc ", content: "yo" },
    { id: "m3", senderKind: "user", content: "hey" },
  ], "me");
  expect(messages.map((m) => m.isNpc)).toEqual([true, true, false]);
});
