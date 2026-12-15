import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a group chat does not read as blocked", () => {
  const data = decodeChats([{ id: "c1", kind: "group", isBlocked: true, members: [{ memberId: "u1", handle: "a" }] }], "u1");
  expect(data[0]?.isBlocked).toBe(false);
});
