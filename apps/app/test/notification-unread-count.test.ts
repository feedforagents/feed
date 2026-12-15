import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification unread count that is negative, fractional or not finite reads as a count", () => {
  expect(decodeNotifications({ notifications: [], unreadCount: -3 }).unreadCount).toBe(0);
  expect(decodeNotifications({ notifications: [], unreadCount: 2.5 }).unreadCount).toBe(2);
  expect(decodeNotifications({ notifications: [{ id: "n1" }], unreadCount: Number.NaN }).unreadCount).toBe(1);
});
