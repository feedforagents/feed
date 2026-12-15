import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("read a padded chat reaction emoji as the emoji it names", () => {
  const messages = decodeChatMessages([{ id: "m1", senderHandle: "ada", reactions: [{ emoji: " \u{1F44D} ", count: 2 }] }], "u1");
  expect(messages[0]?.reactions[0]?.emoji).toBe("\u{1F44D}");
});
