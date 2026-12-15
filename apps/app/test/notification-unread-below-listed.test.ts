import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("an unread count below its listed unread notifications reads at the listed count", () => {
  const payload = decodeNotifications({ notifications: [{ id: "n1" }, { id: "n2" }, { id: "n3" }], unreadCount: 1 });
  expect(payload.unreadCount).toBe(3);
});
