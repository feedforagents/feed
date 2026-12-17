import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("reads a chat message sender name sent as sender_name", () => {
  const data = decodeChatMessages([{ id: "m1", sender_name: "Ada Lovelace", senderHandle: "ada" }], "viewer1");
  expect(data[0]?.senderName).toBe("Ada Lovelace");
});
