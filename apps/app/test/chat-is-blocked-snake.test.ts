import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("reads a chat blocked flag sent as is_blocked", () => {
  const data = decodeChats([{ id: "c-1", is_blocked: true }], "me");
  expect(data[0]?.isBlocked).toBe(true);
});
