import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification does not read as read", () => {
  const data = decodeNotifications([{ id: "n-1", isRead: true }]);
  expect(data.items[0]?.item.read).toBe(false);
});
