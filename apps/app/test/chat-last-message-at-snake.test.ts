import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("reads a chat last message time sent as last_message_at", () => {
  const data = decodeChats([{ id: "c-1", last_message_at: 1700000000000 }], "me");
  expect(data[0]?.lastMessageAt).toBe(1700000000000);
});
