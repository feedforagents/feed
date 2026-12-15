import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat owner who is not a member does not read as owner", () => {
  const chats = decodeChats([{ id: "c1", kind: "group", createdBy: "u1", members: [{ memberId: "u2", handle: "b", role: "owner" }] }], "u1");
  expect(chats[0]?.isOwner).toBe(false);
});
