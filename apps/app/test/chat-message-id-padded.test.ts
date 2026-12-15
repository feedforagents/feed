import { expect, it } from "vitest";
import { decodeChatMessages, decodeChats } from "../src/web/types.ts";

it("read a padded chat id and message id as the bare ids", () => {
  const chats = decodeChats([{ id: " c1 ", kind: "direct", members: [{ memberId: "acct2", handle: "peer" }] }], "acct1");
  expect(chats[0]?.id).toBe("c1");
  const messages = decodeChatMessages([{ id: " m1 ", senderId: "acct2", content: "hi" }], "acct1");
  expect(messages[0]?.id).toBe("m1");
});
