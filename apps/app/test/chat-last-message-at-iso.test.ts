import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("read a chat last-message time sent as an ISO or numeric string", () => {
  const chats = decodeChats([
    { id: "c1", kind: "direct", lastMessageAt: "2023-11-14T22:13:20.000Z" },
    { id: "c2", kind: "direct", lastMessageAt: "1700000000000" },
  ], "u1");
  expect(chats[0]?.lastMessageAt).toBe(1_700_000_000_000);
  expect(chats[1]?.lastMessageAt).toBe(1_700_000_000_000);
});
