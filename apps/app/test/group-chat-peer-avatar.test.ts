import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a group chat does not carry a peer avatar", () => {
  const data = decodeChats([{ id: "c1", kind: "group", members: [{ memberId: "u2", handle: "b", avatarUrl: "https://x/y.png" }, { memberId: "u1", handle: "a" }] }], "u1");
  expect(data[0]?.peerAvatarUrl).toBeNull();
});
