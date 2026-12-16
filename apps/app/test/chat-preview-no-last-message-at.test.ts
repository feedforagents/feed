import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat with no last message time does not carry a last message preview", () => {
  const data = decodeChats([{ id: "c1", kind: "direct", lastMessagePreview: "hi" }], "u1");
  expect(data[0]?.lastMessagePreview).toBeNull();
});
