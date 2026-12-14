import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat member or unread count that is not a count reads as a count", () => {
  const chats = decodeChats([
    { id: "c-1", kind: "direct", memberCount: -2.5, unreadCount: 1.9, lastMessageAt: Number.POSITIVE_INFINITY, members: [] },
    { id: "c-2", kind: "direct", memberCount: 3, unreadCount: 2, lastMessageAt: 1_700_000_000_000, members: [] },
  ], "viewer-1");
  expect(chats.map((chat) => [chat.memberCount, chat.unreadCount, chat.lastMessageAt])).toEqual([
    [0, 1, null],
    [3, 2, 1_700_000_000_000],
  ]);
});
