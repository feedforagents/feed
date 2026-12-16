import { expect, it } from "vitest";
import { decodeAlphaInvites } from "../src/web/types.ts";

it("reads an alpha invite chat title sent as chat_title", () => {
  const data = decodeAlphaInvites([{ id: "inv-1", status: "pending", chat_title: "Alpha Room" }]);
  expect(data[0]?.chatTitle).toBe("Alpha Room"));
});
