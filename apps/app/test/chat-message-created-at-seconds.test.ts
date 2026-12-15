import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("read a chat message created-at in seconds as milliseconds", () => {
  const messages = decodeChatMessages([{ id: "msg1", senderId: "acct2", content: "hi", createdAt: 1_700_000_000 }], "acct1");
  expect(messages[0]?.timestamp).toMatch(/^2023-11-1[45]$/u);
});
