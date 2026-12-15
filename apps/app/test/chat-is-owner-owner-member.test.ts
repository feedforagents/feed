import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a chat viewer listed as its owner member reads as owner", () => {
  const chats = decodeChats({ chats: [{ id: "c1", members: [{ memberId: "v1", handle: "v", role: "owner" }] }] }, "v1");
  expect(chats[0]?.isOwner).toBe(true);
});
