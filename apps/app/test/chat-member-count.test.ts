import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat does not carry a member count beyond its listed members", () => {
  const data = decodeChats([{ id: "c-1", memberCount: 99 }], "me");
  expect(data[0]?.memberCount).toBe(0);
});
