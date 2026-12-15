import { expect, it } from "vitest";
import { decodeChats } from "../src/web/types.ts";

it("a direct chat with only the viewer listed has no peer", () => {
  const chats = decodeChats({ chats: [{ id: "c1", members: [{ memberId: "v1", handle: "v" }] }] }, "v1");
  expect(chats[0]?.peerHandle).toBeNull();
});
