import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification sent twice reads once and counts once", () => {
  const payload = decodeNotifications([
    { id: "n1", kind: "like", title: "First" },
    { id: "n1", kind: "like", title: "Repeat" },
    { id: "n2", kind: "follow", isRead: true },
  ]);
  expect(payload.items.map((n) => n.item.id)).toEqual(["n1", "n2"]);
  expect(payload.items[0]?.item.title).toBe("First");
  expect(payload.unreadCount).toBe(1);
});
