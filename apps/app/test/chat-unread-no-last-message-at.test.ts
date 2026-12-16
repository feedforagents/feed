import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat with no last message time does not read as unread", () => {
  const data = decodeChats([{ id: "c1", kind: "direct", unreadCount: 3 }], "u1");
  expect(data[0]?.unreadCount).toBe(0);
});
