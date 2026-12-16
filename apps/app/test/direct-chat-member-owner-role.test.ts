import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a direct chat member does not read with an owner role", () => {
  const data = decodeChats([{ id: "c1", kind: "direct", members: [{ memberId: "u1", handle: "a", role: "owner" }] }], "u2");
  expect(data[0]?.members[0]?.role).toBe("member");
});
