import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("reads a chat member name sent as name", () => {
  const data = decodeChats([{ id: "c1", members: [{ handle: "ada", name: "Ada Lovelace" }] }], "viewer");
  expect(data[0]?.members[0]?.displayName).toBe("Ada Lovelace");
});
