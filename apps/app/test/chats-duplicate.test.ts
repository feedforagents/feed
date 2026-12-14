import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat sent twice reads once in the chat list", () => {
  const chats = decodeChats([
    { id: "c1", title: "First", unreadCount: 2 },
    { id: "c1", title: "Second", unreadCount: 2 },
    { id: "c2", title: "Other", unreadCount: 0 },
  ], "viewer");
  expect(chats.map((c) => c.id)).toEqual(["c1", "c2"]);
  expect(chats[0]?.title).toBe("First");
});
