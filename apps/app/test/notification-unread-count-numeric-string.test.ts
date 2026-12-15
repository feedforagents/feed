import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("read a numeric-string notification unread count as the number it names", () => {
  expect(decodeNotifications({ notifications: [], unreadCount: "7" }).unreadCount).toBe(7);
});
