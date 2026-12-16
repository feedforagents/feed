import { expect, it } from "vitest";
import { decodeNotifications } from "../src/web/types.ts";

it("a PnL digest notification does not carry a chat id", () => {
  const data = decodeNotifications([{ id: "n1", kind: "pnl_digest", chatId: "c1" }]);
  expect(data.items[0]?.chatId).toBeNull();
});
