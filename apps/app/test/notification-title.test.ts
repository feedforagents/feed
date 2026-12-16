import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification does not carry a title", () => {
  const data = decodeNotifications([{ id: "n-1", title: "Secret" }]);
  expect(data.items[0]?.item.title).toBe("Notification");
});
