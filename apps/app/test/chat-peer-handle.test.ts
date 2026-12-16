import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat does not carry a peer handle", () => {
  const data = decodeChats([{ id: "c-1", members: [{ memberId: "me", handle: "alpha" }, { memberId: "other", handle: "beta" }] }], "me");
  expect(data[0]?.peerHandle).toBeNull();
});
