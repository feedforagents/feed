import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("an alpha invite does not carry a chat id", () => {
  const data = decodeAlphaInvites([{ id: "inv-1", chatId: "chat-1" }]);
  expect(data[0]?.chatId).toBe("");
});
