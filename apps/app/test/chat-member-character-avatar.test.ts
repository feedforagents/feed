import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a character chat member does not carry an avatar", () => {
  const data = decodeChats([{ id: "c1", kind: "user_group", members: [{ memberId: "m1", handle: "bot", memberKind: "npc", avatarUrl: "a.png" }] }], "u1");
  expect(data[0]?.members[0]?.avatarUrl).toBeNull();
});
