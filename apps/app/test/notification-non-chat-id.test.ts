import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification with no chat does not carry a chat id", () => {
  const data = decodeNotifications({ notifications: [{ id: "n1", kind: "follow", chatId: "c1" }] });
  expect(data.items[0]?.chatId).toBeNull();
});
