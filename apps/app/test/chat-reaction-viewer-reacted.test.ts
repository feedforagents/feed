import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("a chat reaction the viewer made does not read as a count of zero", () => {
  const messages = decodeChatMessages([{ id: "m1", senderId: "u2", reactions: [{ emoji: "x", count: 0, reactedByViewer: true }] }], "u1");
  expect(messages[0]?.reactions[0]?.count).toBe(1);
});
