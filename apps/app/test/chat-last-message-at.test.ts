import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat does not carry a last-message time", () => {
  const data = decodeChats([{ id: "c-1", lastMessageAt: 123 }], "me");
  expect(data[0]?.lastMessageAt).toBeNull();
});
