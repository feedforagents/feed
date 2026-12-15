import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("read a padded chat message sender id as the bare id", () => {
  const messages = decodeChatMessages(
    [{ id: "m1", senderId: " acct1 ", senderHandle: "me", content: "hi" }],
    "acct1",
  );
  expect(messages[0]?.isOwn).toBe(true);
});
