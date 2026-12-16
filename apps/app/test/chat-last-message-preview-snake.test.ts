import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("reads a chat last message preview sent as last_message_preview", () => {
  const data = decodeChats([{ id: "c-1", last_message_preview: "hello there" }], "me");
  expect(data[0]?.lastMessagePreview).toBe("hello there");
});
