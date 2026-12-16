import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("a chat message does not carry a sender avatar", () => {
  const data = decodeChatMessages([{ id: "m-1", senderId: "me", senderHandle: "alpha", senderDisplayName: "Alpha One", senderAvatarUrl: "https://x/a.png", senderKind: "npc", isNpc: true, content: "hello", reactions: [{ emoji: "fire", count: 2, reacted: true }] }], "me");
  expect(data[0]?.senderAvatarUrl).toBeUndefined());
});
