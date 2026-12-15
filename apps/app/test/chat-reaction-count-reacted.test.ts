import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("a chat reaction count below its own reaction reads at one", () => {
  const messages = decodeChatMessages({ messages: [{ id: "m1", reactions: [{ emoji: "x", count: 0, reacted: true }] }] }, "v1");
  expect(messages[0]?.reactions[0]?.count).toBe(1);
});
