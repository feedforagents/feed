import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat does not carry an unread count", () => {
  const data = decodeChats([{ id: "c-1", unreadCount: 7 }], "me");
  expect(data[0]?.unreadCount).toBe(0);
});
