import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("an alpha chat does not carry a peer avatar", () => {
  const data = decodeChats([{ id: "c1", kind: "npc_alpha", members: [{ memberId: "u1", handle: "a" }, { memberId: "u2", handle: "b", avatarUrl: "https://example.com/p.png" }] }], "u1");
  expect(data[0]?.peerAvatarUrl).toBeNull();
});
