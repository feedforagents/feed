import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("reads a notification unread count sent as unread_count", () => {
  const data = decodeNotifications({ notifications: [], unread_count: 7 });
  expect(data.unreadCount).toBe(7));
});
