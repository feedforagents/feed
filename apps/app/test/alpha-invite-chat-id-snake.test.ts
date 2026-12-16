import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("reads an alpha invite chat id sent as chat_id", () => {
  const data = decodeAlphaInvites([{ id: "inv-1", status: "pending", chat_id: "c-9" }]);
  expect(data[0]?.chatId).toBe("c-9"));
});
