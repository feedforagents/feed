import { expect, it } from "vitest";
import { decodeChatMessages } from "../src/web/types.ts";

it("reads a chat message sender name sent as display_name", () => {
  const data = decodeChatMessages([{ id: "m1", sender_handle: "ada", display_name: "Ada" }], "viewer");
  expect(data[0]?.senderName).toBe("Ada");
});
