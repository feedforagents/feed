import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a direct chat tier does not read as its subtitle", () => {
  const data = decodeChats([{ id: "c1", kind: "direct", tier: "gold", members: [{ memberId: "u2", handle: "bob" }] }], "u1");
  expect(data[0]?.subtitle).toBe("@bob");
});
