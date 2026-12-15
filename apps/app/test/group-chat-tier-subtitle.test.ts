import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a group chat tier does not read as its subtitle", () => {
  const data = decodeChats([{ id: "c1", kind: "group", tier: "2", members: [{ memberId: "u1", handle: "a" }] }], "u1");
  expect(data[0]?.subtitle).toBe("Group chat");
});
