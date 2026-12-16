import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat does not carry a title", () => {
  const data = decodeChats([{ id: "c-1", title: "Secret" }], "me");
  expect(data[0]?.title).toBe("Chat");
});
