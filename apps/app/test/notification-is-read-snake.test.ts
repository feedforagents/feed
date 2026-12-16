import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("reads a notification read flag sent as is_read", () => {
  const data = decodeNotifications([{ id: "n-1", kind: "reply", is_read: true }]);
  expect(data.items[0]?.item.read).toBe(true));
});
