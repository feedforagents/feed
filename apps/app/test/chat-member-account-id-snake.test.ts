import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("reads a chat member account id sent as account_id", () => {
  const data = decodeChats([{ id: "c1", members: [{ account_id: "a1", handle: "h1" }] }], "viewer");
  expect(data[0]?.members[0]?.memberId).toBe("a1");
});
