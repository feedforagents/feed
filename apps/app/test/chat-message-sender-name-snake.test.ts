import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("reads a chat message sender name sent as sender_display_name", () => {
  const data = decodeChatMessages([{ id: "m-1", sender_id: "u-1", sender_handle: "alpha", content: "hello", sender_display_name: "Alpha One" }], "me");
  expect(data[0]?.senderName).toBe("Alpha One"));
});
