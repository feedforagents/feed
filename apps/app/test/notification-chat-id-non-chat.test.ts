import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a notification that is not a chat or invite does not carry a chat id", () => {
  const data = decodeNotifications([{ id: "n1", kind: "like", chatId: "chat1" }]);
  expect(data.items[0]?.chatId).toBeNull();
});
