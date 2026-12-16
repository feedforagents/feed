import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat does not read as blocked", () => {
  const data = decodeChats([{ id: "c-1", isBlocked: true }], "me");
  expect(data[0]?.isBlocked).toBe(false);
});
