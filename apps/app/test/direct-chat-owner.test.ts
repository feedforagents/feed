import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a direct chat does not read with an owner", () => {
  const data = decodeChats([{ id: "c1", kind: "direct", createdBy: "u1", members: [{ memberId: "u1", handle: "a" }, { memberId: "u2", handle: "b" }] }], "u1");
  expect(data[0]?.isOwner).toBe(false);
});
