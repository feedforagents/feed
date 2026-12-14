import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

const payload = (unreadCount: unknown) => ({
  notifications: [
    { id: "a", kind: "like", title: "Liked", read: false, createdAt: 1000 },
    { id: "b", kind: "like", title: "Liked", read: true, createdAt: 2000 },
  ],
  unreadCount,
});

it("falls back to the unread items when the unread count is not a count", () => {
  expect(decodeNotifications(payload(Number.NaN)).unreadCount).toBe(1);
  expect(decodeNotifications(payload(-3)).unreadCount).toBe(1);
  expect(decodeNotifications(payload(Number.POSITIVE_INFINITY)).unreadCount).toBe(1);
  expect(decodeNotifications(payload(2.7)).unreadCount).toBe(2);
  expect(decodeNotifications(payload(5)).unreadCount).toBe(5);
});
