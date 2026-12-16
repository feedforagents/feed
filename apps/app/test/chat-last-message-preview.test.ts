import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat does not carry a last message preview", () => {
  const data = decodeChats([{ id: "c-1", lastMessagePreview: "Secret" }], "me");
  expect(data[0]?.lastMessagePreview).toBeNull();
});
