import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("read a chat last-message time in seconds as milliseconds", () => {
  const chats = decodeChats([{ id: "c1", kind: "direct", lastMessageAt: 1_700_000_000 }], "u1");
  expect(chats[0]?.lastMessageAt).toBe(1_700_000_000_000);
});
