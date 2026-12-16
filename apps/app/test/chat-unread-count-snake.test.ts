import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("reads a chat unread count sent as unread_count", () => {
  const data = decodeChats([{ id: "c-1", unread_count: 3 }], "me");
  expect(data[0]?.unreadCount).toBe(3);
});
