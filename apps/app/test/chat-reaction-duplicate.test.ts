import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("a chat reaction sent twice reads once on a message", () => {
  const messages = decodeChatMessages([{ id: "m1", senderId: "u2", content: "x", reactions: [{ emoji: "like", count: 2 }, { emoji: "like", count: 2 }] }], "u1");
  expect(messages[0]?.reactions).toHaveLength(1);
});
